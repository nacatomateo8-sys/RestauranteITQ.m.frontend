import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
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
  private ruta = inject(ActivatedRoute);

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
        const volver = this.ruta.snapshot.queryParamMap.get('volver');
        const destino = this.auth.rol() === 'Cliente' && volver?.startsWith('/') && !volver.startsWith('//')
          ? volver
          : this.auth.inicio();
        this.router.navigateByUrl(destino);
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
