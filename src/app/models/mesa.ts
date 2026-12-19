export interface Mesa {
  id: number;
  numero: number;
  capacidad: number;
  codigoQR: string;
  estado: string;
}

export interface MesaDisponibilidad {
  id: number;
  numero: number;
  estado: string;
}
