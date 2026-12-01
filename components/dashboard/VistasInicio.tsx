"use client";

import { useSearchParams } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";
import { urlDeVista, vistaDelInicio, type VistaInicio } from "@/lib/vista-inicio";

/* ============================================================================
   Las dos vistas del panel de control. Llegan ya dibujadas desde el servidor y
   aquí solo se muestra una: cambiar de pestaña es inmediato. La vista sigue en
   la dirección (?vista=) con history.replaceState, que Next refleja en
   useSearchParams sin pedir la página otra vez. Los pestañas son enlaces: con
   Ctrl+clic se abren aparte.
   ========================================================================== */

const NOMBRES: Record<VistaInicio, string> = { dashboard: "Dashboard", pendientes: "Pendientes" };

export function VistasInicio({
    vistas,
    pendientes,
    urgente,
}: {
    readonly vistas: Record<VistaInicio, ReactNode>;
    /** Cuántas alertas hay: se ve en la pestaña aunque se esté en la otra. */
    readonly pendientes: number;
    readonly urgente: boolean;
}) {
    const parametros = useSearchParams();
    const periodo = parametros.get("periodo") ?? undefined;
    const vista = vistaDelInicio(parametros.get("vista") ?? undefined, periodo);

    function cambiar(evento: MouseEvent, opcion: VistaInicio) {
        if (evento.button !== 0 || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
        evento.preventDefault();
        window.history.replaceState(null, "", urlDeVista(opcion, periodo));
    }

    return (
        <>
            <nav aria-label="Vistas del panel" className="-mt-4 flex gap-1 border-b border-[var(--border-subtle)]">
                {(["dashboard", "pendientes"] as const).map((opcion) => (
                    <a
                        key={opcion}
                        href={urlDeVista(opcion, periodo)}
                        onClick={(evento) => cambiar(evento, opcion)}
                        aria-current={vista === opcion ? "page" : undefined}
                        className={`-mb-px flex items-center gap-2 border-b-2 px-3.5 py-2 text-[14px] font-medium transition-colors ${
                            vista === opcion
                                ? "border-[var(--accent)] text-[var(--foreground)]"
                                : "border-transparent text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
                        }`}
                    >
                        {NOMBRES[opcion]}
                        {opcion === "pendientes" && pendientes > 0 ? (
                            <span
                                className={`tabular rounded-full px-1.5 py-0.5 text-[12px] ${
                                    urgente ? "bg-[var(--critico-bg)] text-[var(--critico)]" : "bg-[var(--aviso-bg)] text-[var(--aviso)]"
                                }`}
                            >
                                {pendientes}
                                <span className="sr-only">{urgente ? " pendientes, alguno urgente" : " pendientes"}</span>
                            </span>
                        ) : null}
                    </a>
                ))}
            </nav>

            {(["dashboard", "pendientes"] as const).map((opcion) => (
                <div key={opcion} hidden={vista !== opcion} className={vista === opcion ? "flex flex-col gap-10" : undefined}>
                    {vistas[opcion]}
                </div>
            ))}
        </>
    );
}
