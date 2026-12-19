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
// Foto del plato: se reduce a 600 px y se guarda como texto (data URL) junto al plato
async elegirImagen(evento: Event) {
  const entrada = evento.target as HTMLInputElement;
  const archivo = entrada.files?.[0];
  if (!archivo) return;

  if (!archivo.type.startsWith('image/')) {
    this.error.set('El archivo debe ser una imagen (JPG, PNG o WEBP).');
    entrada.value = '';
    return;
  }

  this.error.set('');
  try {
    this.form.controls.imagenUrl.setValue(await this.reducir(archivo, 600, 0.75));
  } catch {
    this.error.set('No se pudo leer la imagen. Prueba con otra.');
  }
  entrada.value = '';
}

quitarImagen() {
  this.form.controls.imagenUrl.setValue('');
}

private reducir(archivo: File, maxLado: number, calidad: number): Promise<string> {
  return new Promise((resolver, rechazar) => {
    const lector = new FileReader();
    lector.onerror = () => rechazar(new Error('lectura'));
    lector.onload = () => {
      const img = new Image();
      img.onerror = () => rechazar(new Error('imagen'));
      img.onload = () => {
        const escala = Math.min(1, maxLado / Math.max(img.width, img.height));
        const lienzo = document.createElement('canvas');
        lienzo.width = Math.round(img.width * escala);
        lienzo.height = Math.round(img.height * escala);
        lienzo.getContext('2d')!.drawImage(img, 0, 0, lienzo.width, lienzo.height);
        resolver(lienzo.toDataURL('image/jpeg', calidad));
      };
      img.src = lector.result as string;
    };
    lector.readAsDataURL(archivo);
  });
}
  guardar() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.guardando.set(true);
    this.error.set('');

const raw = this.form.getRawValue();
const datos = { ...raw, imagenUrl: raw.imagenUrl.trim() || null };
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
