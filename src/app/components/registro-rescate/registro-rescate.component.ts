import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { RescateService } from '../../services/rescate.service';
import { CATEGORIAS, ESTADOS, Rescate, SEXOS, URGENCIAS } from '../../models/rescate.model';

/** Componente 3: Formulario para registrar (POST) o editar (PUT) un caso de rescate. */
@Component({
  selector: 'app-registro-rescate',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './registro-rescate.component.html',
  styleUrl: './registro-rescate.component.css'
})
export class RegistroRescateComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly servicio = inject(RescateService);
  private readonly ruta = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly categorias = CATEGORIAS;
  readonly urgencias = URGENCIAS;
  readonly estados = ESTADOS;
  readonly sexos = SEXOS;

  readonly idEdicion = signal<string | null>(null);
  readonly guardando = signal(false);
  readonly cargando = signal(false);
  readonly mensaje = signal<{ tipo: 'exito' | 'error'; texto: string } | null>(null);

  /** Formulario reactivo con las mismas validaciones del backend. */
  readonly formulario = this.fb.nonNullable.group({
    titulo: ['', [Validators.required, Validators.maxLength(100)]],
    descripcion: ['', Validators.maxLength(500)],
    categoria: ['Perro', Validators.required],
    urgencia: ['Media', Validators.required],
    estado: ['Rescatado'],
    nombreAnimal: ['', Validators.maxLength(60)],
    raza: [''],
    sexo: ['Desconocido'],
    edadAproximada: [null as number | null, [Validators.min(0), Validators.max(30)]],
    ubicacion: this.fb.nonNullable.group({
      direccion: [''],
      ciudad: ['']
    }),
    reportadoPor: this.fb.nonNullable.group({
      nombre: [''],
      telefono: ['', Validators.pattern(/^[0-9+\-\s]{7,15}$/)],
      email: ['', Validators.email]
    })
  });

  async ngOnInit(): Promise<void> {
    const id = this.ruta.snapshot.paramMap.get('id');
    if (!id) return;
    this.idEdicion.set(id);
    this.cargando.set(true);
    try {
      const r = await this.servicio.obtener(id);
      this.formulario.patchValue({
        titulo: r.titulo,
        descripcion: r.descripcion ?? '',
        categoria: r.categoria,
        urgencia: r.urgencia,
        estado: r.estado ?? 'Rescatado',
        nombreAnimal: r.nombreAnimal ?? '',
        raza: r.raza ?? '',
        sexo: r.sexo ?? 'Desconocido',
        edadAproximada: r.edadAproximada ?? null,
        ubicacion: { direccion: r.ubicacion?.direccion ?? '', ciudad: r.ubicacion?.ciudad ?? '' },
        reportadoPor: {
          nombre: r.reportadoPor?.nombre ?? '',
          telefono: r.reportadoPor?.telefono ?? '',
          email: r.reportadoPor?.email ?? ''
        }
      });
    } catch (e) {
      this.mensaje.set({ tipo: 'error', texto: this.servicio.mensajeError(e) });
    } finally {
      this.cargando.set(false);
    }
  }

  /** Indica si un campo debe mostrar su mensaje de error. */
  invalido(ruta: string): boolean {
    const campo = this.formulario.get(ruta);
    return !!campo && campo.invalid && (campo.touched || campo.dirty);
  }

  async guardar(): Promise<void> {
    this.mensaje.set(null);
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.mensaje.set({ tipo: 'error', texto: 'Revisa los campos marcados en rojo.' });
      return;
    }

    // Se envían solo los campos con contenido (los opcionales vacíos no viajan a la API)
    const v = this.formulario.getRawValue();
    const soloConValor = <T extends object>(obj: T): Partial<T> =>
      Object.fromEntries(Object.entries(obj).filter(([, valor]) => valor !== '' && valor !== null)) as Partial<T>;
    const datos = {
      ...soloConValor({
        titulo: v.titulo, descripcion: v.descripcion, categoria: v.categoria, urgencia: v.urgencia, estado: v.estado,
        nombreAnimal: v.nombreAnimal, raza: v.raza, sexo: v.sexo, edadAproximada: v.edadAproximada
      }),
      ubicacion: soloConValor(v.ubicacion),
      reportadoPor: soloConValor(v.reportadoPor)
    } as unknown as Rescate;

    this.guardando.set(true);
    try {
      const id = this.idEdicion();
      if (id) {
        await this.servicio.actualizar(id, datos);
        this.mensaje.set({ tipo: 'exito', texto: '✅ Rescate actualizado correctamente.' });
      } else {
        await this.servicio.crear(datos);
        this.mensaje.set({ tipo: 'exito', texto: '✅ Rescate registrado correctamente.' });
        this.formulario.reset();
      }
      setTimeout(() => this.router.navigate(['/casos']), 900);
    } catch (e) {
      this.mensaje.set({ tipo: 'error', texto: this.servicio.mensajeError(e) });
    } finally {
      this.guardando.set(false);
    }
  }
}
