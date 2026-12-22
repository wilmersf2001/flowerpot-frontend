import type {
  BaseListParams,
  ListFilters,
} from "@/features/_shared/list-params";
import { CLASS_SESSION_STATUSES } from "./class-sessions.constants";

export type ClassSessionStatus = (typeof CLASS_SESSION_STATUSES)[number];

export interface ClassSessionGymClass {
  id: number;
  name: string;
  /** Precio de clase suelta; `null` = la clase no la admite. Ausente si el backend no lo envía. */
  drop_in_price?: string | number | null;
}

export interface ClassSessionBranch {
  id: number;
  name: string;
}

/** `ClassScheduleResource` anidado (ver módulo de horarios), con `gym_class` anidada. */
export interface ClassSessionClassSchedule {
  id: number;
  gym_class?: ClassSessionGymClass;
  branch?: ClassSessionBranch;
}

/** Resumen del `staff` asociado al instructor (ver módulo de instructores). */
export interface ClassSessionInstructorStaff {
  full_name: string;
  dni: string;
}

export interface ClassSessionInstructor {
  id: number;
  staff?: ClassSessionInstructorStaff;
}

/**
 * Fila de `GET /class-sessions`. `start_time`, `end_time`, `instructor_id` y
 * `max_capacity` son una copia congelada del horario al momento en que se
 * generó la sesión: no reflejan cambios posteriores en `class_schedules`.
 */
export interface ClassSessionRow {
  id: number;
  class_schedule_id: number;
  /** Relaciones: solo vienen si el backend las cargó (`whenLoaded`). */
  class_schedule?: ClassSessionClassSchedule;
  /** `YYYY-MM-DD`. */
  session_date: string;
  /** `HH:MM:SS`. */
  start_time: string;
  /** `HH:MM:SS`. */
  end_time: string;
  instructor_id: number;
  instructor_name?: string;
  instructor?: ClassSessionInstructor;
  max_capacity: number;
  /** Inscritos que ocupan cupo (inscritos, asistieron, faltaron). */
  enrolled_count?: number;
  /** Personas en lista de espera. */
  waitlist_count?: number;
  status: ClassSessionStatus;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface ClassSessionListParams extends BaseListParams {
  class_schedule_id?: string;
  instructor_id?: string;
  status?: ClassSessionStatus;
  branch_id?: string | null;
  session_date_start?: string;
  session_date_end?: string;
}

/** Filtros extra del list (todo salvo paginación/búsqueda), para los combobox. */
export type ClassSessionFilters = ListFilters<ClassSessionListParams>;

/**
 * Cuerpo de `PATCH /class-sessions/{id}` (`UpdateClassSessionRequest`). No
 * existen `store`, `destroy` ni `restore` para este recurso desde la API.
 */
export interface UpdateClassSessionInput {
  instructor_id?: number;
  status?: ClassSessionStatus;
}
