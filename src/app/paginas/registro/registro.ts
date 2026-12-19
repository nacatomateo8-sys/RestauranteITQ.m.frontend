import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-registro',
  imports: [FormsModule, RouterLink],
  styleUrl: './registro.css',
  templateUrl: './registro.html',
})
export class Registro {
  private auth = inject(Auth);
  private router = inject(Router);

  nombre = '';
  correo = '';
  password = '';
  confirmar = '';
  error = signal('');
  cargando = signal(false);

  crear() {
    if (this.cargando()) return;

    const nombre = this.nombre.trim();
    const correo = this.correo.trim().toLowerCase();

    if (nombre.length < 2) return this.error.set('Escribe tu nombre.');
    if (this.password.length < 8) return this.error.set('La contraseña debe tener al menos 8 caracteres.');
    if (this.password !== this.confirmar) return this.error.set('Las contraseñas no coinciden.');

    this.error.set('');
    this.cargando.set(true);

    this.auth.registrar(nombre, correo, this.password).subscribe({
      next: () => {
        this.cargando.set(false);
        this.router.navigateByUrl(this.auth.inicio());
      },
      error: (e: HttpErrorResponse) => {
        this.error.set(this.mensaje(e));
        this.cargando.set(false);
      },
    });
  }

  private mensaje(e: HttpErrorResponse): string {
    if (e.status === 0) return 'No hay conexión con el servidor.';
    if (e.status === 409) return 'Ese correo ya está registrado. Prueba iniciar sesión.';
    if (e.status === 400) return e.error?.error ?? e.error?.mensaje ?? e.error?.title ?? 'Revisa los datos ingresados.';
    return 'No se pudo crear la cuenta. Inténtalo de nuevo.';
  }
}
