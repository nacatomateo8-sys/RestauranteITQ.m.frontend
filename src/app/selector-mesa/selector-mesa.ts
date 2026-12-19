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
  api = inject(MesasApi);
  private destroyRef = inject(DestroyRef);

  mesas = signal<MesaDisponibilidad[]>([]);
  cargando = signal(true);
  error = signal('');
  mesaSeleccionada = computed(() =>
    this.mesas().find(mesa => mesa.numero === this.carrito.mesa()) ?? null
  );

  constructor() {
    timer(0, 10_000)
      .pipe(
        switchMap(() =>
          this.api.disponibles().pipe(
            catchError(() => of(null))
          )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(mesas => {
        this.cargando.set(false);
        if (!mesas) {
          this.error.set('No se pudo consultar la disponibilidad de las mesas.');
          return;
        }

        this.mesas.set(mesas);
        const seleccionada = mesas.find(mesa => mesa.numero === this.carrito.mesa());
        if (seleccionada && !seleccionada.disponible) this.carrito.limpiarMesa();
        this.error.set('');
      });
  }

  seleccionar(event: Event) {
    const numero = Number((event.target as HTMLSelectElement).value);
    if (!numero) {
      this.carrito.limpiarMesa();
      return;
    }

    const mesa = this.mesas().find(opcion => opcion.numero === numero);
    if (mesa?.disponible) this.carrito.ponerMesa(mesa.numero);
  }
}
