import { Component, DestroyRef, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY } from 'rxjs';
import { Auth } from '../../services/auth';
import { Carrito } from '../../services/carrito';
import { Cuenta as CuentaMesa } from '../../services/cuenta';
import { PedidosApi } from '../../services/pedidos-api';

@Component({
  selector: 'app-cuenta',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  styleUrl: './cuenta.css',
  templateUrl: './cuenta.html',
})
export class Cuenta {
  private enNavegador = isPlatformBrowser(inject(PLATFORM_ID));
  private ruta = inject(ActivatedRoute);
  private api = inject(PedidosApi);
  private carrito = inject(Carrito);
  private destruir = inject(DestroyRef);
  private cuentas = inject(CuentaMesa);
  auth = inject(Auth);

  mesa = signal<number | null>(this.mesaInicial());
  ahora = signal(Date.now());
  pagado = signal(false);

  pedidos = computed(() => {
    const mesa = this.mesa();
    const usuario = this.auth.usuario();
    return this.cuentas
      .pedidos()
      .filter(p => !!usuario && p.usuarioId === usuario.id && p.mesa === mesa && !p.pagado);
  });

  total = computed(() => this.pedidos().reduce((suma, p) => suma + p.total, 0));

  platos = computed(() =>
    this.pedidos().reduce((suma, p) => suma + p.lineas.reduce((s, l) => s + l.cantidad, 0), 0)
  );

  // El pedido más antiguo marca desde cuándo se espera
  desde = computed(() => {
    const fechas = this.pedidos().map(p => new Date(p.creadoEn).getTime());
    return fechas.length ? Math.min(...fechas) : null;
  });

  transcurridoMin = computed(() => {
    const desde = this.desde();
    return desde ? Math.max(0, Math.floor((this.ahora() - desde) / 60_000)) : 0;
  });

  // Estimación: 10 min base + 2 min por plato, máximo 45
  estimadoMin = computed(() => Math.min(45, 10 + 2 * this.platos()));

  restanteMin = computed(() => Math.max(0, this.estimadoMin() - this.transcurridoMin()));

  listo = computed(() => {
    const p = this.pedidos();
    return p.length > 0 && p.every(x => /listo|entregado|servido/i.test(x.estado));
  });

  constructor() {
    if (!this.enNavegador) return;

    const reloj = setInterval(() => this.ahora.set(Date.now()), 30_000);
    this.destruir.onDestroy(() => clearInterval(reloj));

    // El estado se refresca si la API deja leerlo; si no, se conserva el último conocido
    this.api
      .vigilar(EMPTY)
      .pipe(takeUntilDestroyed(this.destruir))
      .subscribe(activos => {
        if (activos) this.cuentas.actualizarEstados(activos);
      });
  }

  pagar() {
    const mesa = this.mesa();
    if (!mesa) return;
    this.cuentas.pagar(mesa);
    this.pagado.set(true);
  }

  private mesaInicial(): number | null {
    const n = Number(this.ruta.snapshot.queryParamMap.get('mesa'));
    if (n > 0) {
      this.carrito.ponerMesa(n);
      return n;
    }
    return this.carrito.mesa();
  }
}
