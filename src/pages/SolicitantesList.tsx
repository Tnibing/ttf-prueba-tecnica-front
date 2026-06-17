import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSolicitanteStore } from '../store/useSolicitanteStore';
import { solicitanteService } from '../services/solicitanteService';
import { useAuthStore } from '../store/useAuthStore';
import { ConfirmModal } from '../components/ConfirmModal';

export const SolicitantesList = () => {
  const { solicitantes, setSolicitantes, loading, setLoading } = useSolicitanteStore();
  const { token } = useAuthStore();
  const isAuthenticated = !!token;

  const [modalOpen, setModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ id: string, name: string } | null>(null);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const data = await solicitanteService.getAll();
        setSolicitantes(data);
      } catch (err) {
        console.error("Error cargando datos:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [setSolicitantes, setLoading]);

  const handleOpenDeleteModal = (id: string, nombre: string) => {
    setItemToDelete({ id, name: nombre });
    setModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    
    try {
      await solicitanteService.delete(itemToDelete.id);
      setSolicitantes(solicitantes.filter(s => s.id !== itemToDelete.id));
      setModalOpen(false);
      setItemToDelete(null);
    } catch (err) {
      console.error(err);
      alert("Error al eliminar el solicitante.");
    }
  };

  if (loading) return <div className="p-10 text-primary font-bold">Cargando datos...</div>;

  return (
    <div className="p-6 relative">
      <ConfirmModal 
        isOpen={modalOpen}
        title="Eliminar Solicitante"
        message={`¿Estás seguro de que deseas eliminar a "${itemToDelete?.name}"? Esta acción no se puede deshacer y borrará también sus solicitudes.`}
        onCancel={() => setModalOpen(false)}
        onConfirm={confirmDelete}
      />

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Listado de Solicitantes</h1>
        {isAuthenticated && (
          <Link to="/solicitantes/nuevo" className="bg-primary hover:bg-blue-800 text-white px-4 py-2 rounded-md text-sm font-medium shadow-sm transition-colors">
            + Nuevo Solicitante
          </Link>
        )}
      </div>

      <div className="overflow-x-auto shadow-md rounded-lg">
        <table className="min-w-full bg-white text-sm">
          <thead className="bg-gray-100 border-b border-gray-200 text-gray-600 uppercase text-xs font-semibold tracking-wider">
            <tr>
              <th className="py-4 px-6 text-left">Nombre Completo</th>
              <th className="py-4 px-6 text-left">Email</th>
              <th className="py-4 px-6 text-left">Comunidad Autónoma</th>
              <th className="py-4 px-6 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {solicitantes.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-4 text-center text-gray-500">
                  No hay solicitantes registrados.
                </td>
              </tr>
            ) : (
              solicitantes.map((s) => (
                <tr key={s.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4">{s.nombre} {s.apellidos}</td>
                  <td className="py-3 px-4">{s.email}</td>
                  <td className="py-3 px-4">{s.comunidad_autonoma}</td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex justify-center items-center gap-3">
                      <Link to={`/solicitantes/${s.id}`} className="text-primary hover:underline font-medium">Ver</Link>
                      {isAuthenticated && (
                        <>
                          <Link to={`/solicitantes/editar/${s.id}`} className="text-amber-600 hover:underline font-medium">Editar</Link>
                          <button 
                            onClick={() => handleOpenDeleteModal(s.id as string, `${s.nombre} ${s.apellidos}`)}
                            className="text-red-600 hover:underline font-medium cursor-pointer"
                          >
                            Eliminar
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
