import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { MenuApi } from '../../services/menu-api';

@Component({
  selector: 'app-plato-form',
  imports: [ReactiveFormsModule],
  styleUrl: './plato-form.css',
  templateUrl: './plato-form.html',
})
export class PlatoForm {
  private fb = inject(FormBuilder);
  private api = inject(MenuApi);
  private router = inject(Router);

  // null = crear · número = editar (viene de /admin/platos/:id)
  id: number | null =
    Number(inject(ActivatedRoute).snapshot.paramMap.get('id')) || null;

  error = signal('');
  guardando = signal(false);

  form = this.fb.nonNullable.group({
    nombre:      ['', [Validators.required, Validators.maxLength(100)]],
    descripcion: ['', [Validators.maxLength(250)]],
    precio:      [0,  [Validators.required, Validators.min(0.01)]],
    categoriaId: [1,  [Validators.required, Validators.min(1)]],
    imagenUrl:   [''],
  });

  constructor() {
    if (this.id) {
      this.api.obtener(this.id).subscribe({
      next: p => this.form.patchValue({ ...p, imagenUrl: p.imagenUrl ?? '' }),
        error: (e: HttpErrorResponse) => this.error.set(this.api.mensajeDeError(e)),
      });
    }
  }

  guardar() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.guardando.set(true);
    this.error.set('');

    const datos = this.form.getRawValue();
    const peticion = this.id
      ? this.api.actualizar(this.id, datos)
      : this.api.crear(datos);

    peticion.subscribe({
      next: () => this.router.navigate(['/carta']),
      error: (e: HttpErrorResponse) => {
        this.error.set(this.api.mensajeDeError(e));
        this.guardando.set(false);
      },
    });
  }
}
