import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Rescate, RespuestaApi } from '../models/rescate.model';
import { sanitizarObjeto } from '../utils/sanitizar';

/**
 * Servicio que consume la API REST del backend (Actividad 8)
 * mediante peticiones HTTP asíncronas (async/await).
 */
@Injectable({ providedIn: 'root' })
export class RescateService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/rescates`;

  /** GET /api/rescates – lista todos los casos (con filtros opcionales). */
  async listar(filtros: { estado?: string; categoria?: string; urgencia?: string } = {}): Promise<Rescate[]> {
    let params = new HttpParams();
    if (filtros.estado) params = params.set('estado', filtros.estado);
    if (filtros.categoria) params = params.set('categoria', filtros.categoria);
    if (filtros.urgencia) params = params.set('urgencia', filtros.urgencia);
    const res = await firstValueFrom(this.http.get<RespuestaApi<Rescate[]>>(this.url, { params }));
    return res.data;
  }

  /** GET /api/rescates/:id – obtiene un caso. */
  async obtener(id: string): Promise<Rescate> {
    const res = await firstValueFrom(this.http.get<RespuestaApi<Rescate>>(`${this.url}/${encodeURIComponent(id)}`));
    return res.data;
  }

  /** POST /api/rescates – registra un caso nuevo (datos desinfectados). */
  async crear(rescate: Rescate): Promise<Rescate> {
    const res = await firstValueFrom(this.http.post<RespuestaApi<Rescate>>(this.url, sanitizarObjeto(rescate)));
    return res.data;
  }

  /** PUT /api/rescates/:id – actualiza un caso (completo o solo el estado). */
  async actualizar(id: string, cambios: Partial<Rescate>): Promise<Rescate> {
    const res = await firstValueFrom(
      this.http.put<RespuestaApi<Rescate>>(`${this.url}/${encodeURIComponent(id)}`, sanitizarObjeto(cambios))
    );
    return res.data;
  }

  /** DELETE /api/rescates/:id – elimina un caso. */
  async eliminar(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<RespuestaApi<Rescate>>(`${this.url}/${encodeURIComponent(id)}`));
  }

  /** Convierte un error HTTP en un mensaje claro para el usuario. */
  mensajeError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return 'No se pudo conectar con el servidor. Si es la primera visita, espera unos segundos y vuelve a intentar (el servidor gratuito se está activando).';
      }
      const cuerpo = error.error as Partial<RespuestaApi<unknown>> | null;
      if (cuerpo?.errores?.length) return cuerpo.errores.join(' · ');
      if (cuerpo?.mensaje) return cuerpo.mensaje;
      return `Error ${error.status}: ${error.statusText}`;
    }
    return 'Ocurrió un error inesperado.';
  }
}
