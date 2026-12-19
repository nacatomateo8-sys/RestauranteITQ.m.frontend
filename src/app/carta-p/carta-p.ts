import { Component, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { MenuApi } from '../services/menu-api';
import { Plato } from '../models/platos';
import { Carrito } from '../services/carrito';
import { SelectorMesa } from '../selector-mesa/selector-mesa';   // junto a los otros import
// ...
imports: [CurrencyPipe, RouterLink, SelectorMesa],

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

  platos = toSignal(this.api.platos(), { initialValue: [] as Plato[] });

  constructor() {
    // El QR abre /menu?mesa=5 → guardamos la mesa en el carrito
    const mesa = Number(this.ruta.snapshot.queryParamMap.get('mesa'));
    if (mesa > 0) this.carrito.ponerMesa(mesa);
  }
}
