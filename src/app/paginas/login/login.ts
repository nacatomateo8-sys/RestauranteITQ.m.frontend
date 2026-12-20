import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private auth = inject(Auth);
  private router = inject(Router);

  correo = '';
  password = '';
  error = signal('');
  cargando = signal(false);

  entrar() {
    if (this.cargando()) return;

    this.error.set('');
    this.cargando.set(true);

    this.auth.login(this.correo, this.password).subscribe({
      next: () => {
        this.cargando.set(false);
        this.router.navigateByUrl(this.auth.inicio());
      },
      error: (e) => {
        this.error.set(
          e.status === 0
            ? 'No se pudo conectar con el servidor.'
            : 'Correo o contraseña incorrectos.'
        );
        this.cargando.set(false);
      },
    });
  }
}
