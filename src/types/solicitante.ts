export interface Solicitud {
  id: string;
  solicitante_id: string;
  tipo_ayuda: string;
  fecha_solicitud: string;
  fecha_resolucion?: string | null;
  importe_estimado: number;
  estado: string;
}

export interface Solicitante {
  id?: string;
  nombre: string;
  apellidos: string;
  email: string;
  telefono: string;
  comunidad_autonoma: string;
  solicitudes?: Solicitud[]
}
