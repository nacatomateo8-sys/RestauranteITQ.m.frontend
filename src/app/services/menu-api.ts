import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Plato } from '../models/platos';

@Injectable({ providedIn: 'root' })
export class MenuApi {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/platos`;

  platos() { return this.http.get<Plato[]>(this.url); }
  listar() { return this.platos(); }
  obtener(id: number) { return this.http.get<Plato>(`${this.url}/${id}`); }

  // Solo admin: el interceptor pone el token
  crear(p: Omit<Plato, 'id'>) { return this.http.post<Plato>(this.url, p); }
  actualizar(id: number, p: Omit<Plato, 'id'>) { return this.http.put<Plato>(`${this.url}/${id}`, p); }
  eliminar(id: number) { return this.http.delete<void>(`${this.url}/${id}`); }

  mensajeDeError(e: any): string {
    if (e.status === 0) return 'No hay conexión con el servidor.';
    if (e.status === 401 || e.status === 403) return 'No tienes permiso para esta acción.';
    if (e.status === 404) return 'No encontrado.';
    if (e.status === 400) return e.error?.mensaje ?? e.error?.message ?? e.error?.title ?? 'Error de validación.';
    return 'Ocurrió un error inesperado.';
  }
}
