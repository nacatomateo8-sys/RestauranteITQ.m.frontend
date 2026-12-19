import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { MesaDisponibilidad } from '../models/mesa';

@Injectable({ providedIn: 'root' })
export class MesasApi {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/mesas`;

  disponibles() {
    return this.http.get<MesaDisponibilidad[]>(`${this.url}/disponibles`);
  }

  qr(id: number) {
    return `${this.url}/${id}/qr-publico`;
  }
}
