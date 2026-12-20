import { Component, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Cuenta } from '../services/cuenta';
import { toSignal } from '@angular/core/rxjs-interop';
import { MenuApi } from '../services/menu-api';
import { Plato } from '../models/platos';
import { Carrito } from '../services/carrito';
import { SelectorMesa } from '../selector-mesa/selector-mesa';

@Component({
  selector: 'app-carta-p',
  imports: [CurrencyPipe, RouterLink, SelectorMesa],
  styleUrl: './carta-p.css',
  templateUrl: './carta-p.html',
})
export class CartaP {
  private api = inject(MenuApi);
  private ruta = inject(ActivatedRoute);
  private router = inject(Router);
  private cuenta = inject(Cuenta);
  carrito = inject(Carrito);

  platos = toSignal(this.api.platos(), { initialValue: [] as Plato[] });

  constructor() {
    // El QR abre /menu?mesa=5 → guardamos la mesa en el carrito
    const mesa = Number(this.ruta.snapshot.queryParamMap.get('mesa'));
    if (mesa > 0) {
      this.carrito.ponerMesa(mesa);
      // Segundo escaneo: si la mesa ya pidió y no ha pagado, mostramos su cuenta
      if (this.cuenta.hayPendientes(mesa)) {
        this.router.navigate(['/cuenta'], { queryParams: { mesa }, replaceUrl: true });
      }
    }
  }
}
