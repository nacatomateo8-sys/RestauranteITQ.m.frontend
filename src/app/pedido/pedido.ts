import { Component, DestroyRef, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription } from 'rxjs';
import { Carrito } from '../services/carrito';
import { PedidosApi } from '../services/pedidos-api';
import { NuevoPedido, PedidoActivo } from '../models/pedido';
import { SelectorMesa } from '../selector-mesa/selector-mesa';

@Component({
  imports: [RouterLink, CurrencyPipe, SelectorMesa],
  selector: 'app-pedido',
  styleUrl: './pedido.css',
  templateUrl: './pedido.html',
})
export class Pedido {
  carrito = inject(Carrito);
  private api = inject(PedidosApi);
  private destroyRef = inject(DestroyRef);
  private seguimiento?: Subscription;

  enviando = signal(false);
  error = signal('');
  seguimientoError = signal('');
  confirmado = signal<PedidoActivo | null>(null);

  readonly pasos = [
    { estado: 'Pendiente', texto: 'Pedido recibido' },
    { estado: 'Confirmado', texto: 'Mesero confirmó' },
    { estado: 'EnPreparacion', texto: 'En preparación' },
    { estado: 'Listo', texto: 'Listo para entregar' },
    { estado: 'Entregado', texto: 'Pedido completado' },
  ];

  pasoCompletado(pedido: PedidoActivo, estado: string): boolean {
    const indiceActual = this.pasos.findIndex(paso => paso.estado === pedido.estado);
    const indicePaso = this.pasos.findIndex(paso => paso.estado === estado);
    return indiceActual >= 0 && indicePaso <= indiceActual;
  }

  enviar() {
    const mesa = this.carrito.mesa();
    if (!mesa) {
      this.error.set('Selecciona tu mesa o escanea su QR para enviar el pedido.');
      return;
    }

    // Solo viajan id y cantidad: el precio lo pone la API
    const nuevo: NuevoPedido = {
      mesaNumero: mesa,
      items: this.carrito.items().map(i => ({ platoId: i.plato.id, cantidad: i.cantidad })),
    };

    this.enviando.set(true);
    this.error.set('');
    this.api.enviar(nuevo).subscribe({
      next: p => {
        this.confirmado.set(p);
        this.carrito.vaciar();
        this.enviando.set(false);
        this.seguimiento?.unsubscribe();
        this.seguimiento = this.api.vigilarEstado(p.id)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe(estado => {
            if (estado) {
              this.confirmado.update(actual =>
                actual?.id === estado.id ? { ...actual, estado: estado.estado } : actual
              );
              this.seguimientoError.set('');
            } else {
              this.seguimientoError.set('No se pudo actualizar el estado. Volveremos a intentarlo.');
            }
          });
      },
      error: e => {
        // El carrito NO se vacía: el cliente puede corregir y reintentar
        this.error.set(this.api.mensajeDeError(e));
        this.enviando.set(false);
      },
    });
  }

  nuevoPedido() {
    this.seguimiento?.unsubscribe();
    this.confirmado.set(null);
    this.seguimientoError.set('');
  }
}
