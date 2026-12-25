/**
 * Única fuente de verdad de las rutas del dashboard.
 *
 * Las rutas viven en dos grupos de Next que NO cambian la URL:
 *   src/app/(central)/...  -> panel del SaaS   (admin.<ROOT_DOMAIN>)
 *   src/app/(tenant)/...    -> panel del gimnasio ({slug}.<ROOT_DOMAIN>)
 *
 * `proxy.ts` decide qué panel corresponde según el subdominio.
 */

export const ROUTES = {
  login: "/login",

  central: {
    tenants: "/tenants",
    plans: "/plans",
    subscriptions: "/subscriptions",
    promotions: "/promotions",
    testimonials: "/testimonials",
    siteSettings: "/site-settings",
    gymSettings: "/gym-settings",
    devices: "/devices",
  },

  tenant: {
    dashboard: "/dashboard",
    members: "/members",
    memberships: "/memberships",
    membershipPlans: "/membership-plans",
    payments: "/payments",
    expenses: "/expenses",
    attendance: "/attendance",
    checkIn: "/check-in",
    staff: "/staff",
    leads: "/leads",
    visits: "/visits",
    instructors: "/instructors",
    classes: "/classes",
    equipment: "/equipment",
    inventory: "/inventory",
    sales: "/sales",
    users: "/users",
    branches: "/branches",
    cashRegister: "/cash-register",
    devices: "/readers",
    activity: "/activity",
    settings: "/settings",
    help: "/help",
    settingsCompany: "/settings/company",
    settingsDocuments: "/settings/documents",
    settingsNotifications: "/settings/notifications",
  },
} as const;

/** A dónde se manda al usuario recién autenticado, por panel. */
export const HOME_ROUTE = {
  central: ROUTES.central.tenants,
  tenant: ROUTES.tenant.members,
} as const;
