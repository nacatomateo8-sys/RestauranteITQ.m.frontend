import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, merge, of, switchMap, takeWhile, timer } from 'rxjs';
import { environment } from '../../environments/environment';
import { EstadoPedido, NuevoPedido, PedidoActivo } from '../models/pedido';

@Injectable({ providedIn: 'root' })
export class PedidosApi {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/pedidos`;

  // Cliente desde la mesa: no necesita login
  enviar(pedido: NuevoPedido): Observable<PedidoActivo> {
    return this.http.post<PedidoActivo>(this.url, pedido);
  }

  activos(): Observable<PedidoActivo[]> {
    return this.http.get<PedidoActivo[]>(`${this.url}/activos`);
  }

  avanzar(id: number): Observable<PedidoActivo> {
    return this.http.patch<PedidoActivo>(`${this.url}/${id}/avanzar`, null);
  }

  estado(id: number): Observable<EstadoPedido> {
    return this.http.get<EstadoPedido>(`${this.url}/${id}/estado`);
  }

  vigilarEstado(id: number, cadaMs = 10_000): Observable<EstadoPedido | null> {
    return timer(0, cadaMs).pipe(
      switchMap(() => this.estado(id).pipe(catchError(() => of(null)))),
      takeWhile(estado => estado?.estado !== 'Entregado' && estado?.estado !== 'Cancelado', true)
    );
  }

  // Lista que se refresca sola cada 10 s y también cuando `recarga$` emite.
  // Si una petición falla emite null y el ciclo sigue vivo.
  vigilar(recarga$: Observable<unknown>, cadaMs = 10_000): Observable<PedidoActivo[] | null> {
    return merge(timer(0, cadaMs), recarga$).pipe(
      switchMap(() => this.activos().pipe(catchError(() => of(null))))
    );
  }

  // Tu API responde los errores como { error: "..." }
  mensajeDeError(e: any): string {
    if (e.status === 0) return 'La API no responde.';
    if (e.status === 403) return 'Tu rol no puede hacer esto.';
    return e.error?.error ?? e.error?.mensaje ?? `Error inesperado (${e.status}).`;
  }
}