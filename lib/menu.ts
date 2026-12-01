/* Menu lateral del panel: logica pura (components/Sidebar.tsx). */

/**
 * /dashboard se compara de forma exacta; el resto por prefijo, para que una
 * subruta como /dashboard/core-contable/nuevo siga marcando "Libro diario". Sin la
 * excepcion, /dashboard quedaria activo en todas las pantallas del panel.
 */
export function esRutaActiva(ruta: string, href: string): boolean {
    if (href === "/dashboard") return ruta === "/dashboard";
    return ruta === href || ruta.startsWith(`${href}/`);
}

type Grupo = { readonly id: string; readonly enlaces: readonly { readonly href: string }[] };

/** El grupo que contiene la pantalla abierta: se despliega solo. */
export function grupoDeRuta(ruta: string, grupos: readonly Grupo[]): string | null {
    return grupos.find((g) => g.enlaces.some((e) => esRutaActiva(ruta, e.href)))?.id ?? null;
}

/** La cookie de grupos abiertos ("libros.empresa"). Lo que no parezca un id se descarta. */
export function leerGrupos(valor: string | undefined): string[] {
    return (valor ?? "").split(".").filter((id) => /^[a-z]{1,20}$/.test(id));
}

/** null: no queda nada que recordar. */
export function escribirGrupos(ids: readonly string[]): string | null {
    return ids.length > 0 ? ids.join(".") : null;
}
