import { Component, inject, signal } from '@angular/core';
import { MesasApi } from '../../services/mesas-api';
import { Mesa } from '../../models/mesa';

@Component({
  selector: 'app-qr-mesas',
  templateUrl: './qr-mesas.html',
  styleUrl: './qr-mesas.css',
})
export class QrMesas {
  private api = inject(MesasApi);

  mesas = signal<Mesa[]>([]);
  error = signal('');
  cargando = signal(true);

  constructor() {
    this.api.listar().subscribe({
      next: mesas => {
        this.mesas.set(mesas);
        this.cargando.set(false);
      },
      error: e => {
        this.error.set(e.error?.error ?? 'No se pudieron cargar las mesas.');
        this.cargando.set(false);
      },
    });
  }

  qrUrl(mesa: Mesa): string {
    return this.api.qrUrl(mesa.id);
  }

  imprimir() {
    if (typeof window !== 'undefined') window.print();
  }
}
