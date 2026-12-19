import { Component, inject } from '@angular/core';
import { Carrito } from '../services/carrito';

// Cuántas mesas tiene el restaurante (cámbialo si tienes más o menos)
const TOTAL_MESAS = 10;

@Component({
  selector: 'app-selector-mesa',
  template: `
    <div class="selector">
      <label for="mesa">🪑 Tu mesa</label>
      <select id="mesa" (change)="elegir($any($event.target).value)">
        <option value="" [selected]="!carrito.mesa()">Elige tu mesa…</option>
        @for (n of mesas; track n) {
          <option [value]="n" [selected]="carrito.mesa() === n">Mesa {{ n }}</option>
        }
      </select>
      <small>También puedes escanear el QR que está en tu mesa.</small>
    </div>
  `,
  styles: `
    .selector { display: flex; flex-direction: column; gap: .35rem; align-items: center; margin: 1rem 0; }
    label { font-weight: 600; color: var(--vino); }
    select {
      min-width: 220px; padding: .6rem .9rem; font: inherit;
      border: 1px solid #d1d5db; border-radius: 10px; background: #fff;
    }
    select:focus-visible { outline: 3px solid var(--naranja); outline-offset: 2px; }
    small { color: var(--gris); }
  `,
})
export class SelectorMesa {
  carrito = inject(Carrito);
  mesas = Array.from({ length: TOTAL_MESAS }, (_, i) => i + 1);

  elegir(valor: string) {
    const n = Number(valor);
    if (n > 0) this.carrito.ponerMesa(n);
    else this.carrito.limpiarMesa();
  }
}
