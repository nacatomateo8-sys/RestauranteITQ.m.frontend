import { Component, inject, signal } from '@angular/core';
import { Carrito } from '../services/carrito';

@Component({
  selector: 'app-selector-mesa',
  styleUrl: './selector-mesa.css',
  templateUrl: './selector-mesa.html',
})
export class SelectorMesa {
  carrito = inject(Carrito);
  error = signal('');

  elegir(valor: string) {
    const numero = Number(valor);
    if (!Number.isInteger(numero) || numero < 1 || numero > 999) {
      this.error.set('Ingresa un número de mesa válido.');
      return;
    }
    this.error.set('');
    this.carrito.ponerMesa(numero);
  }

  cambiar() {
    this.carrito.limpiarMesa();
  }
}
