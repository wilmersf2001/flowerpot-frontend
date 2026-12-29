import type { PanelKind } from "@/lib/session";
import { ROUTES } from "@/lib/routes";
import type { NavIconName } from "./nav-icons";

export interface NavItem {
  href: string;
  label: string;
  /** Clave del icono; se resuelve a un componente en `nav-icons.ts` (cliente). */
  icon: NavIconName;
  /**
   * Permiso requerido para ver el item (nombre técnico del catálogo, p. ej.
   * `"members.view"`). `undefined` = siempre visible (sin permiso asociado).
   * Solo aplica al panel tenant; el central no tiene sistema de permisos.
   */
  permission?: string;
  /**
   * Sección del sidebar. Items consecutivos con el mismo `group` comparten un
   * título; sin `group` el item va suelto. Si los permisos ocultan todo un
   * grupo, su título tampoco se muestra (se deriva de los items visibles).
   */
  group?: string;
}

const CENTRAL_NAV: NavItem[] = [
  {
    href: ROUTES.central.tenants,
    label: "Gimnasios",
    icon: "building2",
    group: "Negocio",
  },
  {
    href: ROUTES.central.plans,
    label: "Planes",
    icon: "layers",
    group: "Negocio",
  },
  {
    href: ROUTES.central.subscriptions,
    label: "Suscripciones",
    icon: "creditCard",
    group: "Negocio",
  },
  {
    href: ROUTES.central.promotions,
    label: "Promociones",
    icon: "tag",
    group: "Negocio",
  },
  {
    href: ROUTES.central.testimonials,
    label: "Testimonios",
    icon: "messageSquareQuote",
    group: "Sitio web",
  },
  {
    href: ROUTES.central.siteSettings,
    label: "Sitio web",
    icon: "globe",
    group: "Sitio web",
  },
  {
    href: ROUTES.central.gymSettings,
    label: "Configuración",
    icon: "settings",
    group: "Plataforma",
  },
  {
    href: ROUTES.central.devices,
    label: "Lectores",
    icon: "fingerprint",
    group: "Plataforma",
  },
];

// El orden importa: el sidebar abre una sección cada vez que cambia `group`
// entre items consecutivos, así que los de un mismo grupo van juntos.
const TENANT_NAV: NavItem[] = [
  {
    href: ROUTES.tenant.dashboard,
    label: "Dashboard",
    icon: "layoutDashboard",
    permission: "analytics.view_management",
  },
  {
    href: ROUTES.tenant.members,
    label: "Socios",
    icon: "users",
    permission: "members.view",
    group: "Socios",
  },
  {
    href: ROUTES.tenant.memberships,
    label: "Membresías",
    icon: "ticket",
    permission: "memberships.view",
    group: "Socios",
  },
  {
    href: ROUTES.tenant.membershipPlans,
    label: "Planes de membresía",
    icon: "layers",
    permission: "plans.view",
    group: "Socios",
  },
  {
    href: ROUTES.tenant.leads,
    label: "Leads",
    icon: "userPlus",
    permission: "leads.view",
    group: "Socios",
  },
  {
    href: ROUTES.tenant.visits,
    label: "Visitas",
    icon: "doorOpen",
    permission: "visits.view",
    group: "Socios",
  },
  {
    href: ROUTES.tenant.attendance,
    label: "Asistencia",
    icon: "calendarCheck",
    permission: "attendance.view",
    group: "Operación",
  },
  {
    href: ROUTES.tenant.checkIn,
    label: "Check-in",
    icon: "qrCode",
    permission: "checkin.scan",
    group: "Operación",
  },
  {
    href: ROUTES.tenant.classes,
    label: "Clases",
    icon: "dumbbell",
    permission: "classes.view",
    group: "Operación",
  },
  {
    href: ROUTES.tenant.instructors,
    label: "Instructores",
    icon: "graduationCap",
    permission: "instructors.view",
    group: "Operación",
  },
  {
    href: ROUTES.tenant.sales,
    label: "Ventas",
    icon: "shoppingCart",
    permission: "store.view",
    group: "Ventas y caja",
  },
  {
    href: ROUTES.tenant.payments,
    label: "Pagos",
    icon: "banknote",
    permission: "payments.view",
    group: "Ventas y caja",
  },
  {
    href: ROUTES.tenant.cashRegister,
    label: "Caja",
    icon: "wallet",
    permission: "cash_register.view",
    group: "Ventas y caja",
  },
  {
    href: ROUTES.tenant.expenses,
    label: "Gastos",
    icon: "receipt",
    permission: "expenses.view",
    group: "Ventas y caja",
  },
  {
    href: ROUTES.tenant.inventory,
    label: "Inventario",
    icon: "package",
    permission: "inventory.view",
    group: "Inventario",
  },
  {
    href: ROUTES.tenant.equipment,
    label: "Equipos",
    icon: "wrench",
    permission: "equipment.view",
    group: "Inventario",
  },
  {
    href: ROUTES.tenant.staff,
    label: "Personal",
    icon: "userCog",
    permission: "staff.view",
    group: "Administración",
  },
  {
    href: ROUTES.tenant.users,
    label: "Usuarios",
    icon: "shieldCheck",
    permission: "users.view",
    group: "Administración",
  },
  {
    href: ROUTES.tenant.branches,
    label: "Sedes",
    icon: "building",
    permission: "branches.view",
    group: "Administración",
  },
  {
    href: ROUTES.tenant.devices,
    label: "Lectores",
    icon: "fingerprint",
    permission: "devices.view",
    group: "Administración",
  },
  {
    href: ROUTES.tenant.activity,
    label: "Registro de actividad",
    icon: "history",
    permission: "audit_log.view",
    group: "Administración",
  },
];

/**
 * Zona de configuración del gimnasio. No es un módulo de uso diario: el sidebar
 * la separa del resto (bloque propio al pie) y entra a `/settings`, que tiene
 * su propio layout con sub-navegación.
 */
export const TENANT_SETTINGS_NAV: NavItem[] = [
  {
    href: ROUTES.tenant.settings,
    label: "Configuración",
    icon: "settings",
    permission: "settings.view",
  },
  // Sin permiso: todos lo ven; cada artículo se filtra por lo que el usuario puede usar.
  { href: ROUTES.tenant.help, label: "Ayuda", icon: "help" },
];

export const NAV_BY_PANEL: Record<PanelKind, NavItem[]> = {
  central: CENTRAL_NAV,
  tenant: TENANT_NAV,
};

/** Icono de cada sección en el riel lateral. */
export const NAV_GROUP_ICON: Record<string, NavIconName> = {
  Socios: "users",
  Operación: "calendarCheck",
  "Ventas y caja": "wallet",
  Inventario: "package",
  Administración: "shieldCheck",
  Negocio: "building2",
  "Sitio web": "globe",
  Plataforma: "settings",
};

export interface NavSection {
  id: string;
  label: string;
  icon: NavIconName;
  items: NavItem[];
}

/**
 * Agrupa los items (ya filtrados por permisos) en secciones para el riel.
 * Un item sin `group` (p. ej. Dashboard) es su propia sección de un solo item.
 * Como se arma con lo visible, una sección sin permisos simplemente no existe.
 */
export function buildSections(items: NavItem[]): NavSection[] {
  const sections: NavSection[] = [];
  for (const item of items) {
    const last = sections[sections.length - 1];
    if (item.group && last && last.id === item.group) {
      last.items.push(item);
    } else if (item.group) {
      sections.push({
        id: item.group,
        label: item.group,
        icon: NAV_GROUP_ICON[item.group] ?? item.icon,
        items: [item],
      });
    } else {
      sections.push({
        id: item.href,
        label: item.label,
        icon: item.icon,
        items: [item],
      });
    }
  }
  return sections;
}
