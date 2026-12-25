"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@repo/ui/button";
import { Combobox, type ComboboxOption } from "@repo/ui/combobox";
import {
  AppDialog,
  Field,
  MultiCombobox,
  TextField,
  useFieldBinder,
  useResourceFormSubmit,
} from "@/features/_shared";
import { useCurrentUser } from "@/features/tenant/auth";
import { useBranchOptions } from "@/features/tenant/branches";
import { rolePermissionNames, useCanGrant, useRoles } from "../lib/roles.hooks";
import { roleLabel } from "../lib/users.constants";
import { useCreateUser, useUpdateUser } from "../lib/users.hooks";
import {
  USER_FORM_FIELDS,
  userFormDefaults,
  userFormSchema,
  userToForm,
  toCreateUserInput,
  toUpdateUserInput,
  type UserForm,
} from "../lib/users.schema";
import type { UserRow } from "../lib/users.types";

const FORM_ID = "user-form";

/**
 * Diálogo de usuario. Sin `user` es "Nuevo usuario" (POST); con `user` es
 * "Editar usuario" (PUT). Controlado por el padre.
 */
export function UserFormDialog({
  open,
  user = null,
  onOpenChangeAction,
}: {
  open: boolean;
  /** Usuario a editar. `null`/ausente => modo alta. */
  user?: UserRow | null;
  onOpenChangeAction: (open: boolean) => void;
}) {
  const isEdit = user !== null;
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();

  // Al dueño no se le asignan sedes: tiene acceso a todas.
  const managesBranches = !user?.is_owner;
  const { data: me } = useCurrentUser();
  // El rol solo se elige al crear (en edición va por "Cambiar rol").
  const roles = useRoles({ enabled: open && !isEdit });
  const canGrant = useCanGrant();
  // Solo sedes activas: en una desactivada no se puede trabajar.
  const branchOptions = useBranchOptions(open && managesBranches, { is_active: 1 });

  // Mismas reglas que la API: nadie crea otro dueño y solo el dueño crea administradores.
  const roleOptions: ComboboxOption[] = (roles.data?.data ?? [])
    .filter((role) => role.name !== "gym_owner")
    .filter((role) => role.name !== "admin" || me?.role === "gym_owner")
    // Solo roles dentro de los permisos propios (el dueño, todos).
    .filter((role) => canGrant(rolePermissionNames(role)))
    .map((role) => ({ value: role.name, label: roleLabel(role.name) }));

  // En edición se muestran las sedes que ya tiene aunque no estén en la 1ª página.
  const selectedBranchOptions: ComboboxOption[] = (user?.branches ?? []).map((branch) => ({
    value: String(branch.id),
    label: branch.name,
  }));

  const form = useForm<UserForm>({
    resolver: zodResolver(userFormSchema(isEdit, managesBranches)),
    defaultValues: userFormDefaults,
  });
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = form;
  const bind = useFieldBinder(form, "user");

  // Con una sola sede no hay nada que elegir: se preselecciona al crear.
  const onlyBranchId =
    branchOptions.options.length === 1 ? branchOptions.options[0]!.value : null;

  // Cada vez que se abre, sincroniza con el usuario (edición) o limpia (alta).
  useEffect(() => {
    if (open) reset(
      user
        ? userToForm(user)
        : {
            ...userFormDefaults,
            // Con una sola sede no hay nada que elegir.
            branch_ids: onlyBranchId ? [onlyBranchId] : [],
          },
    );
  }, [open, user, reset, onlyBranchId]);

  const onSubmit = handleSubmit(
    useResourceFormSubmit<UserForm, UserRow>({
      form,
      fields: USER_FORM_FIELDS,
      submit: (values) =>
        user
          ? updateUser.mutateAsync({ id: user.id, input: toUpdateUserInput(values, managesBranches) })
          : createUser.mutateAsync(toCreateUserInput(values)),
      successMessage: (values) =>
        `Usuario "${values.name}" ${isEdit ? "actualizado" : "creado"}.`,
      errorMessage: isEdit
        ? "No se pudo actualizar el usuario."
        : "No se pudo crear el usuario.",
      onSuccess: () => onOpenChangeAction(false),
    }),
  );

  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChangeAction}
      className="max-w-lg"
      title={isEdit ? "Editar usuario" : "Nuevo usuario"}
      description={
        isEdit
          ? "Deja la contraseña en blanco para no cambiarla."
          : "Crea una cuenta de acceso al panel de este gimnasio."
      }
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChangeAction(false)}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button type="submit" form={FORM_ID} disabled={isSubmitting}>
            {isSubmitting
              ? isEdit
                ? "Guardando…"
                : "Creando…"
              : isEdit
                ? "Guardar cambios"
                : "Crear usuario"}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <TextField {...bind("name")} label="Nombre" placeholder="Ana Torres" autoFocus />

        <TextField {...bind("email")} label="Email" type="email" placeholder="ana@gimnasio.com" />

        <div className="grid grid-cols-2 gap-4">
          <TextField
            {...bind("password")}
            label="Contraseña"
            type="password"
            placeholder="••••••••"
            hint={isEdit ? "Opcional." : "Mínimo 8 caracteres."}
          />
          <TextField
            {...bind("password_confirmation")}
            label="Confirmar contraseña"
            type="password"
            placeholder="••••••••"
          />
        </div>

        {!isEdit ? (
          <Field label="Rol" htmlFor="user-role" error={errors.role?.message}>
            <Controller
              control={control}
              name="role"
              render={({ field }) => (
                <Combobox
                  id="user-role"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={roleOptions}
                  placeholder={roles.isPending ? "Cargando roles…" : "Selecciona un rol"}
                  disabled={roles.isPending}
                  aria-invalid={errors.role ? true : undefined}
                />
              )}
            />
          </Field>
        ) : null}

        {managesBranches ? (
          <Field
            label="Sedes"
            htmlFor="user-branches"
            error={errors.branch_ids?.message}
            hint="Sedes donde puede trabajar. Solo aparecen las activas."
          >
            <Controller
              control={control}
              name="branch_ids"
              render={({ field }) => (
                <MultiCombobox
                  id="user-branches"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={[
                    ...selectedBranchOptions.filter(
                      (selected) => !branchOptions.options.some((o) => o.value === selected.value),
                    ),
                    ...branchOptions.options,
                  ]}
                  placeholder="Selecciona las sedes…"
                  aria-invalid={errors.branch_ids ? true : undefined}
                />
              )}
            />
          </Field>
        ) : (
          <p className="text-xs text-muted-foreground">
            El dueño tiene acceso a todas las sedes.
          </p>
        )}
      </form>
    </AppDialog>
  );
}
