// Lo que devuelve la API en /pedidos/activos, /pedidos/{id}/avanzar y POST /pedidos
export interface PedidoActivo {
  id: number;
  mesa: number;
  estado: string;
  total: number;
}

export interface EstadoPedido {
  id: number;
  estado: string;
}

export interface ItemPedido {
  platoId: number;
  cantidad: number;
}

// Lo que espera POST /pedidos (NuevoPedido en C#)
export interface NuevoPedido {
  mesaNumero: number;
  items: ItemPedido[];
}