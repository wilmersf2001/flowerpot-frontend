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
}

const CENTRAL_NAV: NavItem[] = [
  { href: ROUTES.central.tenants, label: "Gimnasios", icon: "building2" },
  { href: ROUTES.central.plans, label: "Planes", icon: "layers" },
  {
    href: ROUTES.central.subscriptions,
    label: "Suscripciones",
    icon: "creditCard",
  },
  { href: ROUTES.central.promotions, label: "Promociones", icon: "tag" },
  { href: ROUTES.central.testimonials, label: "Testimonios", icon: "messageSquareQuote" },
  { href: ROUTES.central.siteSettings, label: "Sitio web", icon: "globe" },
  { href: ROUTES.central.gymSettings, label: "Configuración", icon: "settings" },
  { href: ROUTES.central.devices, label: "Lectores", icon: "fingerprint" },
];

const TENANT_NAV: NavItem[] = [
  {
    href: ROUTES.tenant.dashboard,
    label: "Dashboard",
    icon: "layoutDashboard",
    permission: "analytics.view_management",
  },
  { href: ROUTES.tenant.members, label: "Socios", icon: "users", permission: "members.view" },
  {
    href: ROUTES.tenant.memberships,
    label: "Membresías",
    icon: "ticket",
    permission: "memberships.view",
  },
  {
    href: ROUTES.tenant.membershipPlans,
    label: "Planes de membresía",
    icon: "layers",
    permission: "plans.view",
  },
  { href: ROUTES.tenant.payments, label: "Pagos", icon: "banknote", permission: "payments.view" },
  { href: ROUTES.tenant.expenses, label: "Gastos", icon: "receipt", permission: "expenses.view" },
  {
    href: ROUTES.tenant.attendance,
    label: "Asistencia",
    icon: "calendarCheck",
    permission: "attendance.view",
  },
  { href: ROUTES.tenant.checkIn, label: "Check-in", icon: "qrCode", permission: "checkin.view" },
  { href: ROUTES.tenant.leads, label: "Leads", icon: "userPlus", permission: "leads.view" },
  { href: ROUTES.tenant.visits, label: "Visitas", icon: "doorOpen", permission: "visits.view" },
  { href: ROUTES.tenant.staff, label: "Personal", icon: "userCog", permission: "staff.view" },
  {
    href: ROUTES.tenant.instructors,
    label: "Instructores",
    icon: "graduationCap",
    permission: "instructors.view",
  },
  {
    href: ROUTES.tenant.classes,
    label: "Clases",
    icon: "dumbbell",
    permission: "classes.view",
  },
  {
    href: ROUTES.tenant.inventory,
    label: "Inventario",
    icon: "package",
    permission: "inventory.view",
  },
  {
    href: ROUTES.tenant.equipment,
    label: "Equipos",
    icon: "wrench",
    permission: "equipment.view",
  },
  { href: ROUTES.tenant.sales, label: "Ventas", icon: "shoppingCart", permission: "store.view" },
  { href: ROUTES.tenant.users, label: "Usuarios", icon: "shieldCheck", permission: "users.view" },
  { href: ROUTES.tenant.branches, label: "Sedes", icon: "building", permission: "branches.view" },
  {
    href: ROUTES.tenant.cashRegister,
    label: "Caja",
    icon: "wallet",
    permission: "cash_register.view",
  },
  {
    href: ROUTES.tenant.devices,
    label: "Lectores",
    icon: "fingerprint",
    permission: "devices.view",
  },
  {
    href: ROUTES.tenant.activity,
    label: "Registro de actividad",
    icon: "history",
    permission: "audit_log.view",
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
