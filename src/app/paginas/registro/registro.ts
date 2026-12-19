import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-registro',
  imports: [FormsModule, RouterLink],
  styleUrl: '../login/login.css',
  templateUrl: './registro.html',
})
export class Registro {
  private auth = inject(Auth);
  private router = inject(Router);

  nombre = '';
  correo = '';
  password = '';
  confirmarPassword = '';
  error = signal('');
  cargando = signal(false);

  registrar() {
    if (this.cargando()) return;

    this.error.set('');
    if (this.password !== this.confirmarPassword) {
      this.error.set('Las contraseñas no coinciden.');
      return;
    }

    this.cargando.set(true);
    this.auth.registrar(this.nombre.trim(), this.correo.trim(), this.password).subscribe({
      next: () => {
        this.cargando.set(false);
        this.router.navigateByUrl('/carta');
      },
      error: e => {
        this.error.set(e.error?.error ?? e.error?.mensaje ?? 'No se pudo crear la cuenta.');
        this.cargando.set(false);
      },
    });
  }
}
