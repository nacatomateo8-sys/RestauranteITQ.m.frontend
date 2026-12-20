import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Carrito } from '../services/carrito';
import { PedidosApi } from '../services/pedidos-api';
import { Cuenta } from '../services/cuenta';
import { Auth } from '../services/auth';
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
  auth = inject(Auth);
  private router = inject(Router);
  private ruta = inject(ActivatedRoute);

  constructor() {
    // Al volver del registro/login el pedido guardado en el carrito se envía solo
    if (this.ruta.snapshot.queryParamMap.get('auto') === '1' && this.puedeEnviar()) {
      this.enviar();
    }
  }

  private puedeEnviar() {
    return !this.sinSesion() && !this.esPersonal() && !!this.carrito.mesa() && this.carrito.items().length > 0;
  }

  // El carrito vive en localStorage: se conserva mientras el cliente se registra
  sinSesion = computed(() => !this.auth.usuario());
  esPersonal = computed(() => this.auth.tieneRol('Administrador', 'Mesero', 'Cocina'));

  enviando = signal(false);
  error = signal('');
  confirmado = signal<PedidoActivo | null>(null);

  enviar() {
    if (this.sinSesion() || this.esPersonal()) return;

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
        this.router.navigate(['/cuenta'], { queryParams: { mesa: p.mesa } });
      },
      error: e => {
        // El carrito NO se vacía: el cliente puede corregir y reintentar
        this.error.set(this.api.mensajeDeError(e));
        this.enviando.set(false);
      },
    });
  }
}
