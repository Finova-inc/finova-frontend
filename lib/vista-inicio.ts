/* Panel de control: las dos vistas de /dashboard (app/dashboard/page.tsx). */

export type VistaInicio = "dashboard" | "pendientes";

/**
 * Dashboard salvo que se pida otra. Un ?periodo= sin vista es un enlace a «Por
 * contabilizar» (el selector de mes, las alertas, enlaces guardados): va a Pendientes.
 */
export function vistaDelInicio(vista: string | string[] | undefined, periodo: string | string[] | undefined): VistaInicio {
    if (vista === "pendientes") return "pendientes";
    return vista === undefined && periodo !== undefined ? "pendientes" : "dashboard";
}

/** Con un mes elegido, las dos vistas lo llevan: al volver a Pendientes sigue siendo ese. */
export function urlDeVista(vista: VistaInicio, periodo?: string): string {
    if (vista === "dashboard" && !periodo) return "/dashboard";
    return `/dashboard?${new URLSearchParams({ vista, ...(periodo ? { periodo } : {}) })}`;
}
