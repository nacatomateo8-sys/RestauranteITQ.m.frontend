import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of, switchMap, takeWhile, tap, timer } from 'rxjs';
import { Carrito } from '../services/carrito';
import { PedidosApi } from '../services/pedidos-api';
import { NuevoPedido, PedidoActivo, PedidoSeguimiento } from '../models/pedido';
import { SelectorMesa } from '../selector-mesa/selector-mesa';

const CLAVE_SEGUIMIENTO = 'pedidoSeguimiento';
const PASOS = [
  { estado: 'Pendiente', etiqueta: 'Recibido' },
  { estado: 'Confirmado', etiqueta: 'Mesero confirmó' },
  { estado: 'EnPreparacion', etiqueta: 'En cocina' },
  { estado: 'Listo', etiqueta: 'Listo para entregar' },
  { estado: 'Entregado', etiqueta: 'Completado' },
];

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

  enviando = signal(false);
  error = signal('');
  confirmado = signal<PedidoActivo | null>(null);
  pedidoSeguimiento = signal<PedidoSeguimiento | null>(this.leerSeguimiento());
  pasos = PASOS;
  pasoActual = computed(() => PASOS.findIndex(paso => paso.estado === this.pedidoSeguimiento()?.estado));

  constructor() {
    const pedido = this.pedidoSeguimiento();
    if (pedido && !this.terminado(pedido.estado)) this.vigilar(pedido.id);
  }

  enviar() {
    const seguimiento = this.pedidoSeguimiento();
    if (this.enviando() || (seguimiento && !this.terminado(seguimiento.estado))) {
      return;
    }

    const mesa = this.carrito.mesa();
    if (!mesa) {
      this.error.set('Selecciona una mesa disponible o escanea el QR de tu mesa.');
      return;
    }

    const nuevo: NuevoPedido = {
      mesaNumero: mesa,
      items: this.carrito.items().map(i => ({ platoId: i.plato.id, cantidad: i.cantidad })),
    };

    this.enviando.set(true);
    this.error.set('');
    this.api.enviar(nuevo).subscribe({
      next: pedido => {
        this.confirmado.set(pedido);
        const seguimiento = { id: pedido.id, mesa: pedido.mesa, estado: pedido.estado };
        this.pedidoSeguimiento.set(seguimiento);
        this.guardarSeguimiento(seguimiento);
        this.carrito.vaciar();
        this.enviando.set(false);
        this.vigilar(pedido.id);
      },
      error: e => {
        this.error.set(this.api.mensajeDeError(e));
        this.enviando.set(false);
      },
    });
  }

  dejarSeguimiento() {
    this.pedidoSeguimiento.set(null);
    this.confirmado.set(null);
    if (typeof localStorage !== 'undefined') localStorage.removeItem(CLAVE_SEGUIMIENTO);
  }

  private vigilar(id: number) {
    timer(0, 5_000)
      .pipe(
        switchMap(() =>
          this.api.seguimiento(id).pipe(
            tap(pedido => {
              this.pedidoSeguimiento.set(pedido);
              this.guardarSeguimiento(pedido);
              this.error.set('');
            }),
            catchError(error => {
              this.error.set(this.api.mensajeDeError(error));
              return of(null);
            })
          )
        ),
        takeWhile(pedido => pedido === null || !this.terminado(pedido.estado), true),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  private terminado(estado: string) {
    return estado === 'Entregado' || estado === 'Cancelado';
  }

  private guardarSeguimiento(pedido: PedidoSeguimiento) {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(CLAVE_SEGUIMIENTO, JSON.stringify(pedido));
    }
  }

  private leerSeguimiento(): PedidoSeguimiento | null {
    if (typeof localStorage === 'undefined') return null;
    try {
      return JSON.parse(localStorage.getItem(CLAVE_SEGUIMIENTO) ?? 'null') as PedidoSeguimiento | null;
    } catch {
      return null;
    }
  }
}
