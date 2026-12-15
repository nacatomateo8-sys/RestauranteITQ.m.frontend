import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { MenuApi } from '../../services/menu-api';
import { Plato } from '../../models/platos';

@Component({
  selector: 'app-plato-lista',
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './plato-lista.html',
  styleUrl: './plato-lista.css',
})
export class PlatoLista {
  private api = inject(MenuApi);

  platos = signal<Plato[]>([]);
  cargando = signal(true);
  error = signal('');

  constructor() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.api.listar().subscribe({
      next: lista => { this.platos.set(lista); this.cargando.set(false); },
      error: (e: HttpErrorResponse) => {
        this.error.set(this.api.mensajeDeError(e));
        this.cargando.set(false);
      },
    });
  }

  eliminar(p: Plato) {
    if (!confirm(`¿Eliminar "${p.nombre}"?`)) return;
    this.error.set('');
    this.api.eliminar(p.id).subscribe({
      next: () => this.platos.update(lista => lista.filter(x => x.id !== p.id)),
      error: (e: HttpErrorResponse) => this.error.set(this.api.mensajeDeError(e)),
    });
  }
}