/* ============================================================================
   Logo de Finova: dos barras que suben y una tercera que forma la F. Todas las
   piezas comparten la pendiente (1/2).

   SVG en linea: hereda el tamaño de `className`, no cuesta una petición y los
   tonos salen de --logo-1..3 (globals.css), que cambian con el tema. `fondo`
   fija el juego de tonos cuando el fondo no sigue al tema (el header crema de
   la landing, una cortina oscura). Es decorativo: va siempre junto al nombre.
   Los íconos de app/ (icon, apple-icon, favicon) repiten estos trazos.
   ========================================================================== */

export function LogoFinova({ className, fondo }: { readonly className?: string; readonly fondo?: "claro" | "oscuro" }) {
    return (
        <svg
            viewBox="24 12 208 232"
            width="208"
            height="232"
            aria-hidden="true"
            className={`${fondo ? `logo-sobre-${fondo}` : ""} ${className ?? ""}`}
        >
            <path d="M24 180 68 158V222L24 244Z" fill="var(--logo-1)" />
            <path d="M84 122 128 100V192L84 214Z" fill="var(--logo-2)" />
            <path d="M144 56 232 12V52L188 74V90L220 74V110L188 126V162L144 184Z" fill="var(--logo-3)" />
        </svg>
    );
}
