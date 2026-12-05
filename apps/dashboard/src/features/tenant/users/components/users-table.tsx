"use client";

import { KeyRound, Pencil, Trash2 } from "lucide-react";
import { ApiError } from "@repo/api-client";
import { Badge } from "@repo/ui/badge";
import { Switch } from "@repo/ui/switch";
import { toast } from "@repo/ui/toast";
import { useCurrentUser } from "@/features/tenant/auth";
import {
  DataTable,
  EM_DASH,
  RowActions,
  type Column,
  type DataTablePagination,
} from "@/features/_shared";
import { roleLabel } from "../lib/users.constants";
import { useUpdateUser } from "../lib/users.hooks";
import { UserRow } from "../lib/users.types";

/**
 * Qué puede hacer el usuario actual con una fila (mismas reglas que la API:
 * UpdateUserRequest, DestroyUserRequest y UserRoleService):
 *  - La cuenta del dueño solo la edita él mismo; nadie la elimina ni desactiva.
 *  - A un administrador solo lo gestiona el dueño (él puede editarse a sí mismo).
 *  - Nadie se elimina, desactiva ni cambia el rol a sí mismo.
 */
function allowedActions(row: UserRow, me: { id: string; role: string } | undefined) {
  const isSelf = me != null && row.id === Number(me.id);
  const meIsOwner = me?.role === "gym_owner";
  const managesTarget = !row.is_owner && (row.role !== "admin" || meIsOwner);
  return {
    edit: row.is_owner ? isSelf : managesTarget || isSelf,
    manage: !isSelf && managesTarget,
  };
}

const columns: Column<UserRow>[] = [
  {
    key: "name",
    header: "Nombre",
    cell: (row) => <span className="font-medium">{row.name}</span>,
  },
  {
    key: "email",
    header: "Email",
    cell: (row) => <span className="text-muted-foreground">{row.email}</span>,
  },
  {
    key: "role",
    header: "Rol",
    cell: (row) => (
      <Badge tone="neutral" variant="soft" size="sm">
        {roleLabel(row.role)}
      </Badge>
    ),
  },
  {
    key: "is_owner",
    header: "Dueño",
    cell: (row) =>
      row.is_owner ? (
        <Badge tone="info" size="sm">
          Dueño
        </Badge>
      ) : (
        <span className="text-muted-foreground">{EM_DASH}</span>
      ),
  },
];

export function UsersTable({
  rows,
  isLoading,
  onEditAction,
  onAssignRoleAction,
  onDeleteAction,
  pagination,
  emptyMessage = "Aún no hay usuarios. Crea el primero.",
}: {
  rows: UserRow[];
  isLoading: boolean;
  onEditAction: (user: UserRow) => void;
  onAssignRoleAction: (user: UserRow) => void;
  onDeleteAction: (user: UserRow) => void;
  pagination?: DataTablePagination;
  emptyMessage?: string;
}) {
  const { data: me } = useCurrentUser();
  const updateUser = useUpdateUser();
  const pendingId = updateUser.isPending ? updateUser.variables.id : undefined;

  function handleToggleActive(user: UserRow) {
    const next = !user.is_active;
    updateUser.mutate(
      { id: user.id, input: { is_active: next } },
      {
        onSuccess: () =>
          toast.success(`"${user.name}" ${next ? "activado" : "desactivado: ya no puede iniciar sesión"}.`),
        onError: (err) =>
          toast.error(err instanceof ApiError ? err.message : `No se pudo actualizar a "${user.name}".`),
      },
    );
  }

  // "Activo" va aquí (no en la lista fija de columnas) porque necesita el
  // usuario actual para saber si puede cambiarlo.
  const tableColumns: Column<UserRow>[] = [
    ...columns,
    {
      key: "is_active",
      header: "Activo",
      cell: (row) => (
        <div className="flex items-center gap-2">
          <Switch
            size="sm"
            checked={row.is_active}
            disabled={!allowedActions(row, me).manage || pendingId === row.id}
            onCheckedChange={() => handleToggleActive(row)}
            aria-label={`Activar usuario ${row.name}`}
          />
          <Badge tone={row.is_active ? "success" : "neutral"} variant="soft" size="sm">
            {row.is_active ? "Activo" : "Inactivo"}
          </Badge>
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={tableColumns}
      rows={rows}
      isLoading={isLoading}
      emptyMessage={emptyMessage}
      pagination={pagination}
      rowActions={(row) => {
        const allowed = allowedActions(row, me);
        return (
          <RowActions
            label={`Acciones de ${row.name}`}
            actions={[
              allowed.edit && {
                label: "Editar",
                icon: Pencil,
                onSelect: () => onEditAction(row),
              },
              allowed.manage && {
                label: "Cambiar rol",
                icon: KeyRound,
                onSelect: () => onAssignRoleAction(row),
              },
              allowed.manage && {
                label: "Eliminar",
                icon: Trash2,
                variant: "destructive",
                separatorBefore: true,
                onSelect: () => onDeleteAction(row),
              },
            ]}
          />
        );
      }}
    />
  );
}
