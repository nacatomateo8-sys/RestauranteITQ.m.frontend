import { Component, PLATFORM_ID, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import QRCode from 'qrcode';
import { Carrito } from '../../services/carrito';
import { Cuenta } from '../../services/cuenta';
import { SelectorMesa } from '../../selector-mesa/selector-mesa';

@Component({
  selector: 'app-mi-mesa',
  imports: [RouterLink, SelectorMesa],
  styleUrl: './mi-mesa.css',
  templateUrl: './mi-mesa.html',
})
export class MiMesa {
  private enNavegador = isPlatformBrowser(inject(PLATFORM_ID));
  carrito = inject(Carrito);
  cuenta = inject(Cuenta);

  imagen = signal('');
  url = signal('');
  error = signal('');

  constructor() {
    // El QR se regenera cada vez que cambia el número de mesa
    effect(() => {
      const mesa = this.carrito.mesa();
      if (!this.enNavegador) return;
      if (!mesa) {
        this.imagen.set('');
        this.url.set('');
        return;
      }
      const url = `${window.location.origin}/menu?mesa=${mesa}`;
      this.url.set(url);
      QRCode.toDataURL(url, { width: 320, margin: 2 })
        .then(img => {
          this.imagen.set(img);
          this.error.set('');
        })
        .catch(() => this.error.set('No se pudo generar el código QR.'));
    });
  }
}
