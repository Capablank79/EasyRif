export type ModuleStatus = "operativo" | "demo" | "limite-definido" | "pendiente";

export interface ModuleInfo {
  slug: string;
  name: string;
  description: string;
  /** Fase o build en el que se implementó o planificó. */
  phase: string;
  status: ModuleStatus;
}

/** Registro actualizado de los módulos de la aplicación. */
export const MODULES: readonly ModuleInfo[] = [
  {
    slug: "auth",
    name: "Autenticación",
    description: "Registro, acceso, sesiones en PostgreSQL y recuperación de contraseña.",
    phase: "BUILD-004 / 009",
    status: "operativo",
  },
  {
    slug: "organizations",
    name: "Organizaciones",
    description: "Organizaciones, membresías, permisos RBAC y estadísticas del panel.",
    phase: "BUILD-003 / 004",
    status: "operativo",
  },
  {
    slug: "raffles",
    name: "Rifas",
    description: "Borradores, premios, numeración individual o por talonarios, publicación, cancelación y borrado.",
    phase: "BUILD-005 / 008 / 010",
    status: "operativo",
  },
  {
    slug: "reservations",
    name: "Reservas",
    description: "Reservas atómicas con caducidad, liberación y simulación de compra/pago DEMO.",
    phase: "BUILD-006 / 010",
    status: "demo",
  },
  {
    slug: "receipts",
    name: "Comprobantes",
    description: "Generación idempotente de PDF con código QR y verificación pública de solo lectura.",
    phase: "BUILD-007",
    status: "demo",
  },
  {
    slug: "campaigns",
    name: "Campañas y responsables",
    description: "Talonarios colaborativos, asignación de folios, importación Excel .xlsx y enlaces /v/<token>.",
    phase: "BUILD-008 / 010",
    status: "demo",
  },
  {
    slug: "orders",
    name: "Pedidos y ventas",
    description: "Centro de ventas por rifa con métricas separadas DEMO vs real, filtros y trazabilidad.",
    phase: "BUILD-010",
    status: "demo",
  },
  {
    slug: "drawings",
    name: "Sorteos",
    description: "Simulación auditable en dos etapas (folio y número); sorteo oficial bloqueado.",
    phase: "BUILD-009",
    status: "demo",
  },
  {
    slug: "storage",
    name: "Almacenamiento",
    description: "Carga y re-codificación WebP de imágenes de rifas y premios en almacenamiento local.",
    phase: "BUILD-006",
    status: "operativo",
  },
  {
    slug: "numbered-products",
    name: "Productos numerados",
    description: "Esquema base para productos digitales asociados a números únicos.",
    phase: "Fase futura",
    status: "limite-definido",
  },
  {
    slug: "schools",
    name: "Colegios",
    description: "Cursos, alumnado y vendedores especializados. Extiende el núcleo.",
    phase: "Fase futura",
    status: "pendiente",
  },
];
