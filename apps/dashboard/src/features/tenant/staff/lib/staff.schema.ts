import { z } from "zod";
import { boundedText, numericText, requiredText } from "@/features/_shared/form-schema";
import { localDateOffset } from "@/features/_shared/format";
import type { CreateStaffInput, StaffRow, UpdateStaffInput } from "./staff.types";

/*
 * Mismas reglas que StoreStaffRequest (y que los socios): DNI peruano de 8
 * dígitos, celular de 9 dígitos que empieza con 9, nombres solo con letras.
 */
const NAME_REGEX = /^[\p{L}\s'-]+$/u;
const NAME_MESSAGE = "Solo puede contener letras y espacios.";

/** Se puede registrar a alguien que empieza dentro de este plazo (igual que la API). */
export const STAFF_HIRE_MAX_DAYS_AHEAD = 30;
export const STAFF_HIRE_MIN_DATE = "1980-01-01";

function personName(label: string) {
  return boundedText(label, { max: 100 }).min(2, "Mínimo 2 caracteres.").regex(NAME_REGEX, NAME_MESSAGE);
}

export const staffFormSchema = z.object({
  job_position_id: requiredText("El cargo"),
  first_name: personName("Los nombres"),
  last_name: personName("Los apellidos"),
  dni: requiredText("El DNI").regex(/^\d{8}$/, "El DNI debe tener exactamente 8 dígitos."),
  phone: z
    .string()
    .trim()
    .refine((value) => value === "" || /^9\d{8}$/.test(value), "Debe tener 9 dígitos y empezar con 9."),
  email: z
    .string()
    .trim()
    .max(150, "Máximo 150 caracteres.")
    .refine((value) => value === "" || z.string().email().safeParse(value).success, {
      message: "Correo inválido.",
    }),
  // Opcional: vacío = sin salario registrado
  salary: z.union([
    z.literal(""),
    numericText("El salario", { min: 0, max: 99999.99, decimals: 2 }),
  ]),
  hire_date: requiredText("La fecha de contratación", "f").refine(
    (value) => value >= STAFF_HIRE_MIN_DATE && value <= localDateOffset(STAFF_HIRE_MAX_DAYS_AHEAD),
    `Debe ser una fecha válida, como máximo dentro de ${STAFF_HIRE_MAX_DAYS_AHEAD} días.`,
  ),
  branch_ids: z.array(z.string()),
});

export type StaffForm = z.infer<typeof staffFormSchema>;

export const staffFormDefaults: StaffForm = {
  job_position_id: "",
  first_name: "",
  last_name: "",
  dni: "",
  phone: "",
  email: "",
  salary: "",
  hire_date: "",
  branch_ids: [],
};

/** Campos que el backend puede devolver como error de validación. */
export const STAFF_FORM_FIELDS = [
  "job_position_id",
  "first_name",
  "last_name",
  "dni",
  "phone",
  "email",
  "salary",
  "hire_date",
  "branch_ids",
] as const satisfies readonly (keyof StaffForm)[];

/** Prellena el formulario con los datos de un miembro del personal existente (modo edición). */
export function staffToForm(staff: StaffRow): StaffForm {
  return {
    job_position_id: staff.job_position ? String(staff.job_position.id) : "",
    first_name: staff.first_name,
    last_name: staff.last_name,
    dni: staff.dni,
    phone: staff.phone,
    email: staff.email,
    salary: staff.salary,
    hire_date: staff.hire_date ?? "",
    branch_ids: (staff.branches ?? []).map((branch) => String(branch.id)),
  };
}

/** Convierte el formulario validado al cuerpo de `POST /staff`. */
export function toCreateStaffInput(form: StaffForm): CreateStaffInput {
  return {
    job_position_id: Number(form.job_position_id),
    first_name: form.first_name,
    last_name: form.last_name,
    dni: form.dni,
    phone: form.phone || null,
    email: form.email || null,
    salary: form.salary ? Number(form.salary) : null,
    hire_date: form.hire_date,
    branch_ids: form.branch_ids.map(Number),
  };
}

/** Convierte el formulario validado al cuerpo de `PATCH /staff/{staff}`. */
export function toUpdateStaffInput(form: StaffForm): UpdateStaffInput {
  return {
    job_position_id: Number(form.job_position_id),
    first_name: form.first_name,
    last_name: form.last_name,
    dni: form.dni,
    phone: form.phone || null,
    email: form.email || null,
    salary: form.salary ? Number(form.salary) : null,
    hire_date: form.hire_date,
    branch_ids: form.branch_ids.map(Number),
  };
}
