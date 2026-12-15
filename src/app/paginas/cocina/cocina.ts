import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CurrencyPipe } from '@angular/common';
import { Subject } from 'rxjs';
import { Auth } from '../../services/auth';
import { PedidosApi } from '../../services/pedidos-api';
import { PedidoActivo } from '../../models/pedido';

@Component({
  imports: [CurrencyPipe],
  selector: 'app-cocina',
  templateUrl: './cocina.html',
  styleUrl: './cocina.css',
})
export class Cocina {
  auth = inject(Auth);
  private api = inject(PedidosApi);
  private recarga$ = new Subject<void>();

  pedidos = signal<PedidoActivo[]>([]);
  error = signal('');

  constructor() {
    // Carga al entrar, cada 10 s y después de cada botón
    this.api.vigilar(this.recarga$)
      .pipe(takeUntilDestroyed(inject(DestroyRef)))
      .subscribe(lista => {
        if (lista) { this.pedidos.set(lista); this.error.set(''); }
        else this.error.set('No se pudo actualizar la lista.');
      });
  }

  avanzar(p: PedidoActivo) {
    this.api.avanzar(p.id).subscribe({
      next: () => this.recarga$.next(),
      error: e => {
        this.error.set(e.error?.error ?? 'No se pudo avanzar el pedido.');
        this.recarga$.next();
      },
    });
  }
}