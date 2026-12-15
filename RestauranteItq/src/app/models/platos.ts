// Igual que la entidad Plato de la API (camelCase)
export interface Plato {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  categoriaId: number;
  disponible?: number;   // solo si tu API lo devuelve
  categoria?: string;    // solo de lectura (lo llena la API)
}
