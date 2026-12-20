import { Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import QRCode from 'qrcode';

interface QrMesa {
  mesa: number;
  url: string;
  imagen: string;
}

@Component({
  selector: 'app-qr-mesas',
  imports: [FormsModule],
  styleUrl: './qr-mesas.css',
  templateUrl: './qr-mesas.html',
})
export class QrMesas {
  private enNavegador = isPlatformBrowser(inject(PLATFORM_ID));

  cantidad = 10;
  error = signal('');
  generando = signal(false);
  codigos = signal<QrMesa[]>([]);

  constructor() {
    if (this.enNavegador) this.generar();
  }

  async generar() {
    const total = Math.floor(Number(this.cantidad));
    if (!Number.isInteger(total) || total < 1 || total > 100) {
      this.error.set('Ingresa una cantidad de mesas entre 1 y 100.');
      return;
    }

    this.error.set('');
    this.generando.set(true);

    try {
      const base = window.location.origin;
      const lista: QrMesa[] = [];
      for (let mesa = 1; mesa <= total; mesa++) {
        const url = `${base}/menu?mesa=${mesa}`;
        const imagen = await QRCode.toDataURL(url, { width: 320, margin: 2 });
        lista.push({ mesa, url, imagen });
      }
      this.codigos.set(lista);
    } catch {
      this.error.set('No se pudieron generar los códigos QR.');
    } finally {
      this.generando.set(false);
    }
  }

  imprimir() {
    window.print();
  }
}
