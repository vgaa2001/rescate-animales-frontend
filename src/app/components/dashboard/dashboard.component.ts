import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { RescateService } from '../../services/rescate.service';
import { CATEGORIAS, ESTADOS, Rescate, claseEstado, claseUrgencia, iconoCategoria } from '../../models/rescate.model';

/** Componente 2: Dashboard con indicadores calculados a partir de los datos de la API. */
@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, DatePipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  private readonly servicio = inject(RescateService);

  readonly rescates = signal<Rescate[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');

  readonly total = computed(() => this.rescates().length);
  readonly urgentes = computed(() => this.rescates().filter((r) => r.urgencia === 'Alta' && r.estado !== 'Adoptado'));
  readonly enTratamiento = computed(() => this.rescates().filter((r) => r.estado === 'En Tratamiento').length);
  readonly adoptados = computed(() => this.rescates().filter((r) => r.estado === 'Adoptado').length);
  readonly porEstado = computed(() =>
    ESTADOS.map((estado) => ({ estado, cantidad: this.rescates().filter((r) => r.estado === estado).length }))
  );
  readonly porCategoria = computed(() =>
    CATEGORIAS.map((categoria) => ({ categoria, cantidad: this.rescates().filter((r) => r.categoria === categoria).length }))
  );
  readonly recientes = computed(() => this.rescates().slice(0, 5));

  readonly claseEstado = claseEstado;
  readonly claseUrgencia = claseUrgencia;
  readonly iconoCategoria = iconoCategoria;

  async ngOnInit(): Promise<void> {
    await this.cargar();
  }

  /** Obtiene los casos desde la API (GET /api/rescates). */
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

  porcentaje(cantidad: number): number {
    return this.total() ? Math.round((cantidad / this.total()) * 100) : 0;
  }
}
