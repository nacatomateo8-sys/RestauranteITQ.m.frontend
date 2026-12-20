import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ItemCarrito } from '../models/carrito';
import { PedidoActivo } from '../models/pedido';
import { Auth } from './auth';

const CLAVE = 'cuenta-mesas';

export interface LineaCuenta {
  nombre: string;
  cantidad: number;
  precio: number;
}

export interface PedidoMesa {
  id: number;
  mesa: number;
  estado: string;
  total: number;
  lineas: LineaCuenta[];
  creadoEn: string;
  pagado: boolean;
  usuarioId?: number;
}

@Injectable({ providedIn: 'root' })
export class Cuenta {
  private enNavegador = isPlatformBrowser(inject(PLATFORM_ID));
  private auth = inject(Auth);

  pedidos = signal<PedidoMesa[]>(this.leer());

  // Registra un pedido recién enviado para poder consultarlo al volver a escanear el QR
  registrar(respuesta: PedidoActivo, items: ItemCarrito[]) {
    const nuevo: PedidoMesa = {
      id: respuesta.id,
      mesa: respuesta.mesa,
      estado: respuesta.estado,
      total: respuesta.total,
      lineas: items.map(i => ({ nombre: i.plato.nombre, cantidad: i.cantidad, precio: i.plato.precio })),
      creadoEn: new Date().toISOString(),
      pagado: false,
      usuarioId: this.auth.usuario()?.id,
    };
    this.guardar([...this.pedidos().filter(p => p.id !== nuevo.id), nuevo]);
  }

  // Pedidos de la mesa que todavía no se pagan y que pertenecen al cliente con sesión
  pendientes(mesa: number) {
    return computed(() => this.pedidos().filter(p => this.esPendiente(p, mesa)));
  }

  hayPendientes(mesa: number): boolean {
    return this.pedidos().some(p => this.esPendiente(p, mesa));
  }

  private esPendiente(p: PedidoMesa, mesa: number): boolean {
    const usuario = this.auth.usuario();
    return !!usuario && p.usuarioId === usuario.id && p.mesa === mesa && !p.pagado;
  }

  actualizarEstados(activos: PedidoActivo[]) {
    const porId = new Map(activos.map(a => [a.id, a]));
    let cambio = false;
    const lista = this.pedidos().map(p => {
      const a = porId.get(p.id);
      if (a && (a.estado !== p.estado || a.total !== p.total)) {
        cambio = true;
        return { ...p, estado: a.estado, total: a.total };
      }
      return p;
    });
    if (cambio) this.guardar(lista);
  }

  pagar(mesa: number) {
    this.guardar(this.pedidos().map(p => (this.esPendiente(p, mesa) ? { ...p, pagado: true } : p)));
  }

  private guardar(lista: PedidoMesa[]) {
    this.pedidos.set(lista);
    if (this.enNavegador) localStorage.setItem(CLAVE, JSON.stringify(lista));
  }

  private leer(): PedidoMesa[] {
    if (!this.enNavegador) return [];
    try {
      const datos = JSON.parse(localStorage.getItem(CLAVE) ?? '[]');
      return Array.isArray(datos) ? datos : [];
    } catch {
      return [];
    }
  }
}
