import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Plato } from '../models/platos';
import { ItemCarrito } from '../models/carrito';

const CLAVE = 'carrito';

@Injectable({ providedIn: 'root' })
export class Carrito {
  private enNavegador = isPlatformBrowser(inject(PLATFORM_ID));

  items = signal<ItemCarrito[]>(this.leer());

  // Mesa del QR (null = todavía no escaneó)
  mesa = signal<number | null>(this.leerMesa());

  cantidad = computed(() => this.items().reduce((suma, i) => suma + i.cantidad, 0));
  total = computed(() => this.items().reduce((suma, i) => suma + i.plato.precio * i.cantidad, 0));

  constructor() {
    effect(() => {
      const datos = JSON.stringify(this.items());
      if (this.enNavegador) localStorage.setItem(CLAVE, datos);
    });
  }

  ponerMesa(numero: number) {
    this.mesa.set(numero);
    if (this.enNavegador) localStorage.setItem('mesa', String(numero));
  }

  limpiarMesa() {
    this.mesa.set(null);
    if (this.enNavegador) localStorage.removeItem('mesa');
  }

  agregar(plato: Plato) {
    this.items.update(lista => {
      const yaEsta = lista.find(i => i.plato.id === plato.id);
      return yaEsta
        ? lista.map(i => (i.plato.id === plato.id ? { ...i, cantidad: i.cantidad + 1 } : i))
        : [...lista, { plato, cantidad: 1 }];
    });
  }

  // delta = +1 o -1. Si llega a 0, la fila desaparece.
  cambiar(id: number, delta: number) {
    this.items.update(lista =>
      lista
        .map(i => (i.plato.id === id ? { ...i, cantidad: i.cantidad + delta } : i))
        .filter(i => i.cantidad > 0)
    );
  }

  quitar(id: number) {
    this.items.update(lista => lista.filter(i => i.plato.id !== id));
  }

  vaciar() {
    this.items.set([]);
  }

  private leer(): ItemCarrito[] {
    if (!this.enNavegador) return [];
    try {
      const datos = JSON.parse(localStorage.getItem(CLAVE) ?? '[]');
      return Array.isArray(datos) ? datos : [];
    } catch {
      return [];
    }
  }

  private leerMesa(): number | null {
    if (!this.enNavegador) return null;
    const n = Number(localStorage.getItem('mesa'));
    return n > 0 ? n : null;
  }
}