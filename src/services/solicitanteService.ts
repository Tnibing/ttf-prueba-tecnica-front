import api from './api';
import type { Solicitante } from '../types/solicitante';

export const solicitanteService = {
  getAll: async (): Promise<Solicitante[]> => {
    const response = await api.get('/v1/solicitantes');
    return response.data;
  },

  getById: async (id: string): Promise<Solicitante> => {
    const response = await api.get(`/v1/solicitantes/${id}`);
    return response.data;
  },

  create: async (data: Omit<Solicitante, 'id'>): Promise<Solicitante> => {
    const response = await api.post('/v1/solicitantes', data);
    return response.data;
  },

  update: async (id: string, data: Partial<Solicitante>): Promise<Solicitante> => {
    const response = await api.put(`/v1/solicitantes/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/v1/solicitantes/${id}`);
  }
};
