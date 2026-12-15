import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface PlatoVendido {
  platoId: number;
  nombre: string;
  cantidad: number;
  total: number;
}

export interface EstadoConteo {
  estado: string;
  cantidad: number;
}

export interface ReporteDia {
  fecha: string;
  totalPedidos: number;
  totalVendido: number;
  ticketPromedio: number;
  top5Platos: PlatoVendido[];
  pedidosPorEstado: EstadoConteo[];
}

@Injectable({ providedIn: 'root' })
export class ReporteApi {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/reportes`;

  obtenerDia(fecha: string): Observable<ReporteDia> {
    const params = new HttpParams().set('fecha', fecha);
    return this.http.get<ReporteDia>(`${this.url}/dia`, { params });
  }
}