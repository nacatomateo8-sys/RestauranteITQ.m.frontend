import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, of, switchMap, timer } from 'rxjs';
import { Carrito } from '../services/carrito';
import { MesasApi } from '../services/mesas-api';
import { MesaDisponibilidad } from '../models/mesa';

@Component({
  selector: 'app-selector-mesa',
  templateUrl: './selector-mesa.html',
  styleUrl: './selector-mesa.css',
})
export class SelectorMesa {
  carrito = inject(Carrito);
  private api = inject(MesasApi);
  private destroyRef = inject(DestroyRef);

  mesas = signal<MesaDisponibilidad[]>([]);
  cargando = signal(true);
  error = signal('');
  mesaSeleccionada = computed(() =>
    this.mesas().find(mesa => mesa.numero === this.carrito.mesa()) ?? null
  );

  constructor() {
    timer(0, 15_000)
      .pipe(
        switchMap(() => this.api.disponibilidad().pipe(catchError(() => of(null)))),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(mesas => {
        this.cargando.set(false);
        if (!mesas) {
          this.error.set('No se pudo consultar la disponibilidad de las mesas.');
          return;
        }

        this.mesas.set(mesas);
        this.error.set('');
        const numeroActual = this.carrito.mesa();
        if (numeroActual && !mesas.some(mesa => mesa.numero === numeroActual)) {
          this.error.set(`No se encontró la mesa ${numeroActual}.`);
        }
      });
  }

  seleccionar(event: Event) {
    const numero = Number((event.target as HTMLSelectElement).value);
    if (numero > 0) this.carrito.ponerMesa(numero);
    else this.carrito.limpiarMesa();
  }

  qrUrl(mesa: MesaDisponibilidad): string {
    return this.api.qrUrl(mesa.id);
  }
}
