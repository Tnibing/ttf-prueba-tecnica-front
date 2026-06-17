import api from './api';
import type { Solicitud } from '../types/solicitante';

export const solicitudService = {
  create: async (data: { solicitante_id: string; tipo_ayuda: string; importe_estimado: number }): Promise<Solicitud> => {
    const response = await api.post('/v1/solicitudes', data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/v1/solicitudes/${id}`);
  },

  updateEstado: async (id: string, estado: string): Promise<void> => {
    await api.put(`/v1/solicitudes/${id}`, { estado });
  }
};
