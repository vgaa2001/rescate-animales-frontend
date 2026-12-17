/**
 * Modelo de datos de un caso de rescate (igual al esquema de la API REST).
 * Atributos mínimos de la guía: titulo, descripcion, categoria, urgencia y estado.
 */
export type Categoria = 'Perro' | 'Gato' | 'Silvestre';
export type Urgencia = 'Alta' | 'Media' | 'Baja';
export type EstadoRescate = 'Rescatado' | 'En Tratamiento' | 'En Adopción' | 'Adoptado';
export type Sexo = 'Macho' | 'Hembra' | 'Desconocido';

export interface Rescate {
  _id?: string;
  titulo: string;
  descripcion?: string;
  categoria: Categoria;
  urgencia: Urgencia;
  estado?: EstadoRescate;
  // Datos complementarios
  nombreAnimal?: string;
  raza?: string;
  sexo?: Sexo;
  edadAproximada?: number | null;
  ubicacion?: { direccion?: string; ciudad?: string };
  reportadoPor?: { nombre?: string; telefono?: string; email?: string };
  fechaRescate?: string;
  createdAt?: string;
  updatedAt?: string;
}

/** Forma de las respuestas de la API: { ok, data, total?, mensaje? } */
export interface RespuestaApi<T> {
  ok: boolean;
  data: T;
  total?: number;
  mensaje?: string;
  errores?: string[];
}

export const CATEGORIAS: Categoria[] = ['Perro', 'Gato', 'Silvestre'];
export const URGENCIAS: Urgencia[] = ['Alta', 'Media', 'Baja'];
export const ESTADOS: EstadoRescate[] = ['Rescatado', 'En Tratamiento', 'En Adopción', 'Adoptado'];
export const SEXOS: Sexo[] = ['Macho', 'Hembra', 'Desconocido'];

/** Clase CSS del badge según el estado (UI Kit de la Unidad 3). */
export function claseEstado(estado?: EstadoRescate): string {
  switch (estado) {
    case 'En Tratamiento': return 'badge--tratamiento';
    case 'En Adopción': return 'badge--adopcion';
    case 'Adoptado': return 'badge--adoptado';
    default: return 'badge--rescatado';
  }
}

/** Clase CSS del badge según la urgencia (UI Kit de la Unidad 3). */
export function claseUrgencia(urgencia?: Urgencia): string {
  if (urgencia === 'Alta') return 'badge--alta';
  if (urgencia === 'Media') return 'badge--media';
  return 'badge--baja';
}

/** Emoji representativo de la categoría. */
export function iconoCategoria(categoria?: Categoria): string {
  if (categoria === 'Perro') return '🐶';
  if (categoria === 'Gato') return '🐱';
  return '🦜';
}
