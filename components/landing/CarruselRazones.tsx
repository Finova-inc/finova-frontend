"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Carrusel de las cuatro razones.
 *
 * Desliza solo cada 7 s mientras está a la vista; se detiene al apuntarlo o
 * enfocarlo y no avanza solo con "reducir movimiento". Las animaciones de cada
 * diapositiva corren una vez cuando queda activa y a la vista (landing.css,
 * clases .en-vista y .activa).
 *
 * Las diapositivas llegan armadas desde Razones.tsx (servidor): aquí solo se
 * maneja cuál está activa.
 */

export type DiapositivaRazon = {
    readonly id: string;
    readonly nombre: string;
    /** Clase del fondo: recorte de la foto acorde a lo que explica. */
    readonly clase: string;
    readonly texto: ReactNode;
    readonly animacion: ReactNode;
};

const INTERVALO_MS = 7000;

const prefiereQuieto = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function CarruselRazones({ diapositivas }: { readonly diapositivas: readonly DiapositivaRazon[] }) {
    const total = diapositivas.length;
    const [actual, setActual] = useState(0);
    const [enVista, setEnVista] = useState(false);
    const carrusel = useRef<HTMLDivElement>(null);
    const pista = useRef<HTMLUListElement>(null);
    const detenido = useRef(false);

    const ir = useCallback(
        (destino: number) => {
            const el = pista.current;
            if (!el) return;
            const n = (destino + total) % total;
            el.scrollTo({ left: n * el.clientWidth, behavior: prefiereQuieto() ? "auto" : "smooth" });
        },
        [total],
    );

    // Con la posición del desplazamiento se sabe cuál está activa, sea por flecha, índice o dedo.
    function alDesplazar() {
        const el = pista.current;
        if (!el?.clientWidth) return;
        setActual(Math.min(total - 1, Math.max(0, Math.round(el.scrollLeft / el.clientWidth))));
    }

    useEffect(() => {
        const el = carrusel.current;
        if (!el) return;
        const observador = new IntersectionObserver(([entrada]) => setEnVista(entrada.isIntersecting), { threshold: 0.5 });
        observador.observe(el);
        return () => observador.disconnect();
    }, []);

    // El temporizador se reinicia en cada cambio, así tras una navegación manual no salta enseguida.
    useEffect(() => {
        const id = window.setInterval(() => {
            if (enVista && !detenido.current && !prefiereQuieto() && !document.hidden) ir(actual + 1);
        }, INTERVALO_MS);
        return () => window.clearInterval(id);
    }, [actual, enVista, ir]);

    // Al cambiar el ancho, la diapositiva activa sigue siendo la misma.
    useEffect(() => {
        const alCambiarTamano = () => pista.current?.scrollTo({ left: actual * pista.current.clientWidth, behavior: "auto" });
        window.addEventListener("resize", alCambiarTamano);
        return () => window.removeEventListener("resize", alCambiarTamano);
    }, [actual]);

    const detener = () => {
        detenido.current = true;
    };
    const reanudar = () => {
        detenido.current = false;
    };

    return (
        <>
            <div
                ref={carrusel}
                className={`carrusel${enVista ? " en-vista" : ""}`}
                role="region"
                aria-roledescription="carrusel"
                aria-label="Por qué Finova"
                onMouseEnter={detener}
                onMouseLeave={reanudar}
                onFocus={detener}
                onBlur={reanudar}
            >
                <ul ref={pista} className="pista" onScroll={alDesplazar}>
                    {diapositivas.map((d, k) => (
                        <li key={d.id} className={`diapositiva ${d.clase}${k === actual ? " activa" : ""}`} aria-label={`${k + 1} de ${total}`}>
                            <div className="texto">{d.texto}</div>
                            {d.animacion}
                        </li>
                    ))}
                </ul>
                <button type="button" className="flecha ant" aria-label="Anterior" onClick={() => ir(actual - 1)}>
                    &#8249;
                </button>
                <button type="button" className="flecha sig" aria-label="Siguiente" onClick={() => ir(actual + 1)}>
                    &#8250;
                </button>
            </div>
            <div className="indice">
                {diapositivas.map((d, k) => (
                    <button key={d.id} type="button" aria-current={k === actual ? "true" : undefined} onClick={() => ir(k)}>
                        {d.nombre}
                    </button>
                ))}
            </div>
        </>
    );
}
