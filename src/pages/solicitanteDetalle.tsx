import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { solicitanteService } from '../services/solicitanteService';
import { solicitudService } from '../services/solicitudService';
import { useAuthStore } from '../store/useAuthStore';
import type { Solicitante, Solicitud } from '../types/solicitante';
import { ConfirmModal } from '../components/ConfirmModal';

const TIPOS_AYUDA = ['Alquiler', 'ChequeBebé', 'IngresoMínimoVital', 'BonoCulturalJoven']; 

const getEstadoColor = (estado: string, isSelect: boolean = false) => {
  if (isSelect) {
    switch (estado) {
      case 'Pendiente': return 'bg-yellow-50 text-yellow-800 border-yellow-200';
      case 'EnRevisión': return 'bg-blue-50 text-blue-800 border-blue-200';
      case 'Concedida': return 'bg-green-50 text-green-800 border-green-200';
      case 'Denegada': return 'bg-red-50 text-red-800 border-red-200';
      default: return 'bg-gray-50 text-gray-800 border-gray-200';
    }
  }
  
  switch (estado) {
    case 'Pendiente': return 'bg-yellow-100 text-yellow-800';
    case 'EnRevisión': return 'bg-blue-100 text-blue-800';
    case 'Concedida': return 'bg-green-100 text-green-800';
    case 'Denegada': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

export const SolicitanteDetalle = () => {
  const { id } = useParams<{ id: string }>();
  const [solicitante, setSolicitante] = useState<Solicitante | null>(null);
  const [loading, setLoading] = useState(true);
  
  const { token } = useAuthStore();
  const isAuthenticated = !!token;

  const [importe, setImporte] = useState('');
  const [tipoAyuda, setTipoAyuda] = useState('');
  const [saving, setSaving] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [solicitudToDelete, setSolicitudToDelete] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      solicitanteService.getById(id)
        .then(setSolicitante)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleCambiarEstado = async (idSolicitud: string, nuevoEstado: string) => {
    try {
      await solicitudService.updateEstado(idSolicitud, nuevoEstado);
      
      setSolicitante(prev => prev ? {
        ...prev,
        solicitudes: prev.solicitudes?.map(s => 
          s.id === idSolicitud ? { ...s, estado: nuevoEstado } : s
        )
      } : null);
    } catch (err) {
      console.error(err);
      alert("Error al actualizar el estado. Revisa la consola.");
    }
  };

  const handleCrearSolicitud = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setSaving(true);
    try {
      const nuevaSolicitud = await solicitudService.create({
        solicitante_id: id,
        tipo_ayuda: tipoAyuda,
        importe_estimado: Number(importe)
      });
      setSolicitante(prev => prev ? {
        ...prev,
        solicitudes: [...(prev.solicitudes || []), nuevaSolicitud]
      } : null);
      setImporte('');
      setTipoAyuda('');
    } catch (err) {
      console.error(err);
      alert("Error al guardar la solicitud.");
    } finally {
      setSaving(false);
    }
  };

  const handleOpenDeleteModal = (idSolicitud: string) => {
    setSolicitudToDelete(idSolicitud);
    setModalOpen(true);
  };

  const confirmDeleteSolicitud = async () => {
    if (!solicitudToDelete) return;
    
    try {
      await solicitudService.delete(solicitudToDelete);
      setSolicitante(prev => prev ? {
        ...prev,
        solicitudes: prev.solicitudes?.filter(s => s.id !== solicitudToDelete)
      } : null);
      setModalOpen(false); // Cierra la modal
      setSolicitudToDelete(null); // Limpia el estado
    } catch (err) {
      console.error(err);
      alert("Error al eliminar la solicitud.");
    }
  };

  if (loading) return <div className="p-10 font-bold text-primary">Cargando detalle...</div>;
  if (!solicitante) return <div className="p-10 text-red-500">Solicitante no encontrado.</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6 relative">
      
      <ConfirmModal 
        isOpen={modalOpen}
        title="Eliminar Solicitud"
        message="¿Estás seguro de que deseas eliminar esta solicitud? Esta acción no se puede deshacer."
        onCancel={() => setModalOpen(false)}
        onConfirm={confirmDeleteSolicitud}
      />

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">
          {solicitante.nombre} {solicitante.apellidos}
        </h1>
        <Link to="/solicitantes" className="text-sm text-gray-500 hover:text-primary underline">
          Volver al listado
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="space-y-6 md:col-span-1">
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-lg font-semibold border-b pb-2 mb-3">Datos Personales</h2>
            <div className="space-y-2 text-sm text-gray-600">
              <p><strong>Email:</strong> {solicitante.email}</p>
              <p><strong>Teléfono:</strong> {solicitante.telefono}</p>
              <p><strong>Comunidad:</strong> {solicitante.comunidad_autonoma}</p>
            </div>
          </div>

          <div className="bg-blue-50 p-5 rounded-xl border border-blue-100">
            <h2 className="text-lg font-semibold text-primary mb-3">Gestión de Solicitudes</h2>
            
            {isAuthenticated ? (
              <form onSubmit={handleCrearSolicitud} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Ayuda</label>
                  <select
                    required
                    value={tipoAyuda}
                    onChange={(e) => setTipoAyuda(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md sm:text-sm bg-white"
                  >
                    <option value="">Seleccionar...</option>
                    {TIPOS_AYUDA.map(tipo => (
                      <option key={tipo} value={tipo}>{tipo}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Importe Estimado (€)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={importe}
                    onChange={(e) => setImporte(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md sm:text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-primary hover:bg-blue-800 text-white py-2 rounded-md font-medium transition-colors disabled:opacity-50"
                >
                  {saving ? 'Guardando...' : 'Añadir Solicitud'}
                </button>
              </form>
            ) : (
              <div className="bg-white p-4 rounded-md text-sm text-gray-600 text-center border border-gray-200 shadow-sm">
                Debes <Link to="/login" className="text-primary font-semibold hover:underline">iniciar sesión</Link> para añadir nuevas solicitudes.
              </div>
            )}
          </div>
        </div>

        <div className="md:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden self-start">
          <div className="p-5 border-b bg-gray-50 flex justify-between items-center">
            <h2 className="text-lg font-semibold">Historial de Solicitudes</h2>
          </div>
          <div className="p-0 overflow-x-auto">
            <table className="min-w-full text-sm text-left">
              <thead className="bg-gray-100 text-gray-600 font-medium border-b">
                <tr>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Tipo Ayuda</th>
                  <th className="px-4 py-3">Importe</th>
                  <th className="px-4 py-3">Estado</th>
                  {isAuthenticated && <th className="px-4 py-3 text-right">Acciones</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(!solicitante.solicitudes || solicitante.solicitudes.length === 0) ? (
                  <tr>
                    <td colSpan={isAuthenticated ? 5 : 4} className="px-4 py-8 text-center text-gray-500">
                      No hay solicitudes registradas.
                    </td>
                  </tr>
                ) : (
                  solicitante.solicitudes.map(sol => (
                    <tr key={sol.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        {new Date(sol.fecha_solicitud).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 font-medium">{sol.tipo_ayuda}</td>
                      <td className="px-4 py-3">{Number(sol.importe_estimado).toLocaleString('es-ES')} €</td>
                      <td className="px-4 py-3">
                        {isAuthenticated ? (
                          <select
                            value={sol.estado}
                            onChange={(e) => handleCambiarEstado(sol.id, e.target.value)}
                            className={`px-2 py-1 rounded-md text-xs font-semibold shadow-sm cursor-pointer outline-none focus:ring-1 focus:ring-primary ${getEstadoColor(sol.estado, true)}`}
                          >
                            <option value="Pendiente">Pendiente</option>
                            <option value="EnRevisión">En Revisión</option>
                            <option value="Concedida">Concedida</option>
                            <option value="Denegada">Denegada</option>
                          </select>
                        ) : (
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEstadoColor(sol.estado, false)}`}>
                              {sol.estado === 'EnRevisión' ? 'En Revisión' : sol.estado}
                            </span>
                        )}
                      </td>
                      {isAuthenticated && (
                        <td className="px-4 py-3 text-right">
                          <button 
                            onClick={() => handleOpenDeleteModal(sol.id)}
                            className="text-red-600 hover:text-red-800 text-xs font-semibold uppercase tracking-wider"
                          >
                            Eliminar
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
        
      </div>
    </div>
  );
};
