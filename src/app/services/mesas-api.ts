import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Mesa, MesaDisponibilidad } from '../models/mesa';

@Injectable({ providedIn: 'root' })
export class MesasApi {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/mesas`;

  disponibilidad(): Observable<MesaDisponibilidad[]> {
    return this.http.get<MesaDisponibilidad[]>(`${this.url}/disponibilidad`);
  }

  listar(): Observable<Mesa[]> {
    return this.http.get<Mesa[]>(this.url);
  }

  qrUrl(id: number): string {
    if (typeof window === 'undefined') return '';
    const origin = window.location.origin;
    const url = new URL(`${this.url}/${id}/qr`, origin);
    url.searchParams.set('origin', origin);
    return url.toString();
  }
}
