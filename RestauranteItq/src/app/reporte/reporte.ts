import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../services/auth';
import { ReporteApi, ReporteDia } from '../services/reporte-api';

@Component({
  selector: 'app-reporte',
  imports: [CurrencyPipe, FormsModule, RouterLink],
  template: `
    <section class="reporte">
      <header class="cabecera">
        <h1>Reporte del día</h1>
        <div class="acciones">
          <label>Fecha
            <input type="date" [ngModel]="fecha()" (ngModelChange)="cambiarFecha($event)" />
          </label>
          <a routerLink="/" class="btn">← Inicio</a>
          <button type="button" class="btn btn-sec" (click)="salir()">Cerrar sesión</button>
        </div>
      </header>

      @if (cargando()) { <p>Cargando…</p> }
      @if (error()) { <p class="error">{{ error() }}</p> }

      @if (reporte(); as r) {
        <div class="tarjetas">
          <div class="tarjeta"><span>Total vendido</span><strong>{{ r.totalVendido | currency }}</strong></div>
          <div class="tarjeta"><span>Pedidos</span><strong>{{ r.totalPedidos }}</strong></div>
          <div class="tarjeta"><span>Ticket promedio</span><strong>{{ r.ticketPromedio | currency }}</strong></div>
        </div>

        <h2>Top 5 platos</h2>
        @if (r.top5Platos.length) {
          <table>
            <thead><tr><th>#</th><th>Plato</th><th>Cantidad</th><th>Total</th></tr></thead>
            <tbody>
              @for (p of r.top5Platos; track p.platoId; let i = $index) {
                <tr>
                  <td>{{ i + 1 }}</td><td>{{ p.nombre }}</td>
                  <td>{{ p.cantidad }}</td><td>{{ p.total | currency }}</td>
                </tr>
              }
            </tbody>
          </table>
        } @else { <p>Sin ventas en esta fecha.</p> }

        <h2>Pedidos por estado</h2>
        @for (e of r.pedidosPorEstado; track e.estado) {
          <div class="barra-fila">
            <span class="etiqueta">{{ e.estado }}</span>
            <div class="barra"><div class="relleno" [style.width.%]="porcentaje(e.cantidad)"></div></div>
            <span class="valor">{{ e.cantidad }}</span>
          </div>
        } @empty { <p>Sin pedidos en esta fecha.</p> }
      }
    </section>
  `,
  styles: `
    .reporte { max-width: 900px; margin: 0 auto; padding: 1.5rem 1rem;
      font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; }
    .cabecera { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap;
      gap: 1rem; border-bottom: 3px solid #f97316; padding-bottom: .5rem; }
    h1 { margin: 0; color: #7c2d12; }
    h2 { color: #7c2d12; margin-top: 1.5rem; }
    .acciones { display: flex; align-items: center; gap: .75rem; flex-wrap: wrap; }
    .acciones label { display: flex; align-items: center; gap: .4rem; font-weight: 600; }
    input[type=date] { padding: .4rem .6rem; border: 1px solid #d1d5db; border-radius: 8px; }
    .btn { padding: .45rem 1rem; background: #f97316; color: #fff; text-decoration: none; font-weight: 600;
      border: 0; border-radius: 999px; cursor: pointer; font-size: .95rem; }
    .btn:hover { background: #c2410c; }
    .btn-sec { background: #fff7ed; color: #c2410c; border: 2px solid #f97316; }
    .btn-sec:hover { background: #f97316; color: #fff; }
    .tarjetas { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 1rem; margin: 1.25rem 0; }
    .tarjeta { padding: 1rem 1.25rem; background: #fff; border: 1px solid #e5e7eb; border-radius: 12px;
      box-shadow: 0 1px 3px rgba(0,0,0,.08); display: flex; flex-direction: column; gap: .25rem; }
    .tarjeta span { color: #6b7280; }
    .tarjeta strong { font-size: 1.7rem; color: #c2410c; }
    table { width: 100%; border-collapse: collapse; background: #fff; }
    th { background: #fff7ed; color: #7c2d12; }
    th, td { padding: .6rem; border-bottom: 1px solid #eee; text-align: left; }
    .barra-fila { display: grid; grid-template-columns: 140px 1fr 40px; align-items: center; gap: .5rem; margin: .5rem 0; }
    .barra { background: #eee; border-radius: 6px; height: 20px; overflow: hidden; }
    .relleno { background: #f97316; height: 100%; transition: width .3s; }
    .valor { font-weight: 600; }
    .error { color: #b91c1c; }
  `,
})
export class Reporte {
  private api = inject(ReporteApi);
  private auth = inject(Auth);
  private router = inject(Router);

  fecha = signal(this.hoy());
  reporte = signal<ReporteDia | null>(null);
  cargando = signal(false);
  error = signal('');

  private maximo = computed(() =>
    Math.max(1, ...(this.reporte()?.pedidosPorEstado.map(e => e.cantidad) ?? [])));

  constructor() { this.cargar(); }

  cambiarFecha(f: string) {
    this.fecha.set(f);
    this.cargar();
  }

  porcentaje(cantidad: number) {
    return (cantidad / this.maximo()) * 100;
  }

  salir() {
    this.auth.salir();
    this.router.navigate(['/login']);
  }

  private cargar() {
    if (!this.fecha()) return;
    this.cargando.set(true);
    this.error.set('');
    this.api.obtenerDia(this.fecha()).subscribe({
      next: r => { this.reporte.set(r); this.cargando.set(false); },
      error: e => {
        this.reporte.set(null);
        this.cargando.set(false);
        this.error.set(
          e.status === 400 ? 'Fecha no válida.'
          : e.status === 401 ? 'Tu sesión venció. Inicia sesión de nuevo.'
          : e.status === 403 ? 'No tienes permiso para ver este reporte.'
          : 'No se pudo cargar el reporte.');
      },
    });
  }

  // yyyy-MM-dd en hora local (toISOString usa UTC y puede dar el día siguiente)
  private hoy() {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  }
}