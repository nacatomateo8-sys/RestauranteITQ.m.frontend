import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Carrito } from '../services/carrito';
import { PedidosApi } from '../services/pedidos-api';
import { Cuenta } from '../services/cuenta';
import { NuevoPedido, PedidoActivo } from '../models/pedido';
import { SelectorMesa } from '../selector-mesa/selector-mesa';

@Component({
  selector: 'app-pedido',
  imports: [RouterLink, CurrencyPipe, SelectorMesa],
  styleUrl: './pedido.css',
  templateUrl: './pedido.html',
})
export class Pedido {
  carrito = inject(Carrito);
  private api = inject(PedidosApi);
  private cuenta = inject(Cuenta);

  enviando = signal(false);
  error = signal('');
  confirmado = signal<PedidoActivo | null>(null);

  enviar() {
    const mesa = this.carrito.mesa();
    if (!mesa) {
      this.error.set('Elige tu mesa o escanea el QR para enviar el pedido.');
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
        this.cuenta.registrar(p, this.carrito.items());
        this.confirmado.set(p);
        this.carrito.vaciar();
        this.enviando.set(false);
      },
      error: e => {
        // El carrito NO se vacía: el cliente puede corregir y reintentar
        this.error.set(this.api.mensajeDeError(e));
        this.enviando.set(false);
      },
    });
  }
}
