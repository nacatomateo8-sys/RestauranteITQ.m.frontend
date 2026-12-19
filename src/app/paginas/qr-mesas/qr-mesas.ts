import { Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import QRCode from 'qrcode';

interface QrMesa {
  numero: number;
  url: string;
  imagen: string;
}

@Component({
  selector: 'app-qr-mesas',
  templateUrl: './qr-mesas.html',
  styleUrl: './qr-mesas.css',
})
export class QrMesas {
  private enNavegador = isPlatformBrowser(inject(PLATFORM_ID));

  cantidad = signal(10);
  qrs = signal<QrMesa[]>([]);
  generando = signal(false);

  constructor() {
    this.generar();
  }

  cambiarCantidad(valor: string) {
    const n = Math.floor(Number(valor));
    this.cantidad.set(Math.min(Math.max(n || 1, 1), 50));
  }

  async generar() {
    if (!this.enNavegador) return;
    this.generando.set(true);
    const lista: QrMesa[] = [];
    for (let numero = 1; numero <= this.cantidad(); numero++) {
      const url = `${location.origin}/menu?mesa=${numero}`;
      const imagen = await QRCode.toDataURL(url, { width: 320, margin: 1, errorCorrectionLevel: 'M' });
      lista.push({ numero, url, imagen });
    }
    this.qrs.set(lista);
    this.generando.set(false);
  }

  imprimir() {
    if (this.enNavegador) window.print();
  }
}
