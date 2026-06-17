import { create } from 'zustand';
import type { Solicitante } from '../types/solicitante';

interface SolicitanteState {
  solicitantes: Solicitante[];
  loading: boolean;
  setSolicitantes: (list: Solicitante[]) => void;
  addSolicitante: (s: Solicitante) => void;
  setLoading: (status: boolean) => void;
}

export const useSolicitanteStore = create<SolicitanteState>((set) => ({
  solicitantes: [],
  loading: false,
  setSolicitantes: (list) => set({ solicitantes: list }),
  addSolicitante: (s) => set((state) => ({ solicitantes: [...state.solicitantes, s] })),
  setLoading: (status) => set({ loading: status }),
}));
