import { Component, inject, signal } from '@angular/core';
import { catchError, of } from 'rxjs';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { MenuApi } from '../services/menu-api';
import { Plato } from '../models/platos';
import { Carrito } from '../services/carrito';

@Component({
  selector: 'app-carta-p',
  imports: [CurrencyPipe, RouterLink],
  styleUrl: './carta-p.css',
  templateUrl: './carta-p.html',
})
export class CartaP {
  private api = inject(MenuApi);
  private ruta = inject(ActivatedRoute);
  carrito = inject(Carrito);

  error = signal('');

  // Si la API falla mostramos un mensaje en vez de romper la página
  platos = toSignal(
    this.api.platos().pipe(
      catchError(e => {
        this.error.set(this.api.mensajeDeError(e));
        return of([] as Plato[]);
      })
    ),
    { initialValue: [] as Plato[] }
  );

  constructor() {
    // El QR abre /menu?mesa=5 → guardamos la mesa en el carrito
    const mesa = Number(this.ruta.snapshot.queryParamMap.get('mesa'));
    if (mesa > 0) this.carrito.ponerMesa(mesa);
  }
}