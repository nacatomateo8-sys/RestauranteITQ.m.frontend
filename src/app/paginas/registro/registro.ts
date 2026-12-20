import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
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
  error = signal('');
  cargando = signal(false);

  crear() {
    if (this.cargando()) return;

    if (this.password.length < 6) {
      this.error.set('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    this.error.set('');
    this.cargando.set(true);

    this.auth.registrar(this.nombre.trim(), this.correo.trim(), this.password).subscribe({
      next: () => {
        this.cargando.set(false);
        this.router.navigateByUrl(this.auth.inicio());
      },
      error: (e) => {
        this.error.set(
          e.status === 0
            ? 'No se pudo conectar con el servidor.'
            : e.status === 409
              ? 'Ya existe una cuenta con ese correo.'
              : 'No se pudo crear la cuenta. Revisa los datos.'
        );
        this.cargando.set(false);
      },
    });
  }
}
