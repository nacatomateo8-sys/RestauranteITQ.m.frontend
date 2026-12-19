import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { LoginRespuesta, Usuario } from '../models/auth';

@Injectable({ providedIn: 'root' })
export class Auth {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/auth`;

  // localStorage no existe en el servidor (SSR)
  private leer(clave: string): string | null {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(clave);
  }

  // Quién inició sesión (null = nadie). Se lee al abrir la app.
  usuario = signal<Usuario | null>(this.leerUsuario());

  private leerUsuario(): Usuario | null {
    try {
      return JSON.parse(this.leer('usuario') ?? 'null') as Usuario | null;
    } catch {
      return null;
    }
  }

  login(correo: string, password: string) {
    return this.http
      .post<LoginRespuesta>(this.url + '/login', { correo, password })
      .pipe(tap(r => this.guardar(r)));
  }

  registrar(nombre: string, correo: string, password: string) {
    return this.http
      .post<LoginRespuesta>(this.url + '/registro-cliente', { nombre, correo, password })
      .pipe(tap(r => this.guardar(r)));
  }

  private guardar(r: LoginRespuesta) {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('token', r.token);
      localStorage.setItem('expira', r.expira);
      localStorage.setItem('usuario', JSON.stringify(r.usuario));
    }
    this.usuario.set(r.usuario);
  }

  token() {
    return this.leer('token');
  }

  estaLogueado() {
    const expira = this.leer('expira');
    return !!this.token() && !!expira && new Date(expira) > new Date();
  }

  // Solo limpia la sesión; quien la llama decide a dónde navegar
  salir() {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('expira');
      localStorage.removeItem('usuario');
    }
    this.usuario.set(null);
  }

  // Rol de la sesión vigente (null si no hay sesión o ya venció)
  rol(): string | null {
    return this.estaLogueado() ? this.usuario()?.rol ?? null : null;
  }

  // Pantalla de inicio según el rol
  inicio(): string {
    switch (this.rol()) {
      case 'Administrador': return '/panel';
      case 'Mesero': return '/mesero';
      case 'Cocina': return '/cocina';
      case 'Cliente': return '/carta';
      default: return '/login';
    }
  }

  tieneRol(...roles: string[]): boolean {
    const u = this.usuario();
    return !!u && roles.includes(u.rol);
  }
}
