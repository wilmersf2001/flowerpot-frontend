import { z } from "zod";
import { boundedText } from "@/features/_shared/form-schema";
import type { CreateUserInput, UpdateUserInput, UserRow } from "./users.types";

/**
 * Formulario de usuario (alta y edición). En alta la contraseña es
 * obligatoria; en edición, dejarla vacía significa "no cambiarla" -por eso el
 * schema depende de `isEdit` en vez de ser una constante. `managesBranches` es
 * `false` al editar al dueño: accede a todas las sedes y no se le asignan. El
 * rol solo se elige al crear (luego va por "Cambiar rol").
 */
export function userFormSchema(isEdit: boolean, managesBranches = true) {
  return z
    .object({
      name: boundedText("El nombre", { max: 120 }),
      email: z
        .string()
        .trim()
        .min(1, "El email es obligatorio.")
        .email("Ingresa un email válido."),
      password: z.string(),
      password_confirmation: z.string(),
      role: z.string(),
      branch_ids: z.array(z.string()),
    })
    .superRefine((values, ctx) => {
      if (!isEdit && !values.role) {
        ctx.addIssue({ code: "custom", path: ["role"], message: "Selecciona el rol del usuario." });
      }
      // Sin sedes no puede trabajar en el panel (igual que la API)
      if (managesBranches && values.branch_ids.length === 0) {
        ctx.addIssue({ code: "custom", path: ["branch_ids"], message: "Asigna al menos una sede." });
      }
      const changingPassword = !isEdit || values.password.length > 0;
      if (!changingPassword) return;
      if (values.password.length < 8) {
        ctx.addIssue({
          code: "custom",
          path: ["password"],
          message: "La contraseña debe tener al menos 8 caracteres.",
        });
      }
      // Igual que la API: al menos una letra y un número
      if (!/[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(values.password) || !/\d/.test(values.password)) {
        ctx.addIssue({
          code: "custom",
          path: ["password"],
          message: "La contraseña debe tener letras y números.",
        });
      }
      if (values.password !== values.password_confirmation) {
        ctx.addIssue({
          code: "custom",
          path: ["password_confirmation"],
          message: "Las contraseñas no coinciden.",
        });
      }
    });
}

export type UserForm = z.infer<ReturnType<typeof userFormSchema>>;

export const userFormDefaults: UserForm = {
  name: "",
  email: "",
  password: "",
  password_confirmation: "",
  role: "",
  branch_ids: [],
};

/** Campos que el backend puede devolver como error de validación. */
export const USER_FORM_FIELDS = [
  "name",
  "email",
  "password",
  "password_confirmation",
  "role",
  "branch_ids",
] as const satisfies readonly (keyof UserForm)[];

/** Prellena el formulario con los datos de un usuario existente (modo edición). */
export function userToForm(user: UserRow): UserForm {
  return {
    name: user.name,
    email: user.email,
    password: "",
    password_confirmation: "",
    role: user.role ?? "",
    branch_ids: (user.branches ?? []).map((branch) => String(branch.id)),
  };
}

/** Convierte el formulario validado al cuerpo de `POST /users`. */
export function toCreateUserInput(form: UserForm): CreateUserInput {
  return {
    name: form.name,
    email: form.email,
    password: form.password,
    password_confirmation: form.password_confirmation,
    role: form.role,
    branch_ids: form.branch_ids.map(Number),
  };
}

/**
 * Convierte el formulario validado al cuerpo de `PUT /users/{user}`. Omite
 * la contraseña si el usuario no la tocó, y las sedes si es el dueño.
 */
export function toUpdateUserInput(form: UserForm, managesBranches = true): UpdateUserInput {
  return {
    name: form.name,
    email: form.email,
    ...(managesBranches ? { branch_ids: form.branch_ids.map(Number) } : {}),
    ...(form.password
      ? {
          password: form.password,
          password_confirmation: form.password_confirmation,
        }
      : {}),
  };
}
