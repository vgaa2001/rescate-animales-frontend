import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { RescateService } from '../../services/rescate.service';
import {
  CATEGORIAS, ESTADOS, EstadoRescate, Rescate, URGENCIAS, claseEstado, claseUrgencia, iconoCategoria
} from '../../models/rescate.model';

/** Componente 4: Listado de casos con búsqueda, filtros, cambio de estado (PUT) y eliminación (DELETE). */
@Component({
  selector: 'app-listado-casos',
  imports: [FormsModule, RouterLink, DatePipe],
  templateUrl: './listado-casos.component.html',
  styleUrl: './listado-casos.component.css'
})
export class ListadoCasosComponent implements OnInit {
  private readonly servicio = inject(RescateService);

  readonly categorias = CATEGORIAS;
  readonly urgencias = URGENCIAS;
  readonly estados = ESTADOS;

  readonly rescates = signal<Rescate[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly aviso = signal('');
  readonly procesando = signal<string | null>(null);

  // Filtros (se aplican en el navegador sobre los datos de la API)
  readonly busqueda = signal('');
  readonly filtroEstado = signal('');
  readonly filtroCategoria = signal('');
  readonly filtroUrgencia = signal('');

  readonly filtrados = computed(() => {
    const texto = this.busqueda().toLowerCase().trim();
    return this.rescates().filter((r) =>
      (!this.filtroEstado() || r.estado === this.filtroEstado()) &&
      (!this.filtroCategoria() || r.categoria === this.filtroCategoria()) &&
      (!this.filtroUrgencia() || r.urgencia === this.filtroUrgencia()) &&
      (!texto ||
        (r.titulo ?? '').toLowerCase().includes(texto) ||
        (r.nombreAnimal ?? '').toLowerCase().includes(texto) ||
        (r.ubicacion?.ciudad ?? '').toLowerCase().includes(texto))
    );
  });

  readonly claseEstado = claseEstado;
  readonly claseUrgencia = claseUrgencia;
  readonly iconoCategoria = iconoCategoria;

  async ngOnInit(): Promise<void> {
    await this.cargar();
  }

  /** READ: obtiene la lista desde la API. */
  async cargar(): Promise<void> {
    this.cargando.set(true);
    this.error.set('');
    try {
      this.rescates.set(await this.servicio.listar());
    } catch (e) {
      this.error.set(this.servicio.mensajeError(e));
    } finally {
      this.cargando.set(false);
    }
  }

  /** UPDATE: cambia solo el estado del caso. */
  async cambiarEstado(rescate: Rescate, estado: string): Promise<void> {
    if (!rescate._id || estado === rescate.estado) return;
    this.procesando.set(rescate._id);
    try {
      const actualizado = await this.servicio.actualizar(rescate._id, { estado: estado as EstadoRescate });
      this.rescates.update((lista) => lista.map((r) => (r._id === actualizado._id ? actualizado : r)));
      this.mostrarAviso(`Estado de "${actualizado.titulo}" actualizado a "${actualizado.estado}".`);
    } catch (e) {
      this.error.set(this.servicio.mensajeError(e));
    } finally {
      this.procesando.set(null);
    }
  }

  /** DELETE: elimina el caso previa confirmación. */
  async eliminar(rescate: Rescate): Promise<void> {
    if (!rescate._id) return;
    if (!confirm(`¿Eliminar el caso "${rescate.titulo}"? Esta acción no se puede deshacer.`)) return;
    this.procesando.set(rescate._id);
    try {
      await this.servicio.eliminar(rescate._id);
      this.rescates.update((lista) => lista.filter((r) => r._id !== rescate._id));
      this.mostrarAviso(`Caso "${rescate.titulo}" eliminado.`);
    } catch (e) {
      this.error.set(this.servicio.mensajeError(e));
    } finally {
      this.procesando.set(null);
    }
  }

  limpiarFiltros(): void {
    this.busqueda.set('');
    this.filtroEstado.set('');
    this.filtroCategoria.set('');
    this.filtroUrgencia.set('');
  }

  private mostrarAviso(texto: string): void {
    this.aviso.set(texto);
    setTimeout(() => this.aviso.set(''), 3000);
  }
}
