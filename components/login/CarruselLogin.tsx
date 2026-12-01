"use client";

import { useEffect, useState } from "react";

import { LogoFinova } from "@/components/ui/LogoFinova";

/**
 * Vitrina del login: foto de contabilidad a todo el panel y, sobre ella, una
 * tarjeta de vidrio con lo que hace Finova.
 *
 * Avanza sola, siempre: un setTimeout por diapositiva. No se pausa con el mouse ni
 * depende de animationend, porque con "reducir movimiento" activado en el sistema
 * las animaciones CSS terminan al instante y el carrusel se quedaba quieto. La
 * barra del segmento activo es solo indicador visual.
 *
 * La foto es la misma de la landing (public/landing/foto-fondo.webp) con un
 * encuadre distinto en cada diapositiva; el cambio entre ellas es un fundido de
 * opacidad. La tarjeta de vidrio es un solo elemento con desenfoque, a diferencia
 * de las de la landing, que se quitaron por lentas.
 */

/**
 * Duración de cada diapositiva. Debe coincidir con los 8s de
 * --animate-carrusel y de [data-progreso-carrusel] en globals.css.
 */
const DURACION_MS = 8000;

interface Diapositiva {
    readonly id: string;
    readonly titulo: string;
    readonly destacado: string;
    readonly descripcion: string;
    /** Encuadre de la foto: tamaño y posición del fondo. */
    readonly encuadre: { readonly size: string; readonly position: string };
}

const DIAPOSITIVAS: readonly Diapositiva[] = [
    {
        id: "libro-diario",
        titulo: "Cada asiento,",
        destacado: "cuadrado antes de registrarse",
        descripcion: "La partida doble se valida en cada línea y el libro diario queda inmutable, como exige el Código de Comercio.",
        encuadre: { size: "auto 150%", position: "30% 100%" },
    },
    {
        id: "plan-cuentas",
        titulo: "Tu plan de cuentas NIIF,",
        destacado: "listo en un clic",
        descripcion: "Carga la plantilla base para PYMES y ajústala a tu cliente, con la jerarquía de agrupación siempre consistente.",
        encuadre: { size: "auto 150%", position: "100% 92%" },
    },
    {
        id: "empresas",
        titulo: "Todas tus empresas,",
        destacado: "una sola cuenta",
        descripcion: "Cambia de cliente sin cerrar sesión. Tu rol se respeta en cada empresa y los datos nunca se mezclan.",
        encuadre: { size: "auto 125%", position: "85% 20%" },
    },
];

export function CarruselLogin({ className = "" }: { className?: string }) {
    const [actual, setActual] = useState(0);
    const diapositiva = DIAPOSITIVAS[actual];

    // Depende de `actual`: elegir un segmento a mano reinicia la cuenta, así
    // la diapositiva elegida dura completa y la barra queda sincronizada.
    useEffect(() => {
        const id = window.setTimeout(() => setActual((indice) => (indice + 1) % DIAPOSITIVAS.length), DURACION_MS);
        return () => window.clearTimeout(id);
    }, [actual]);

    return (
        <section
            aria-roledescription="carrusel"
            aria-label="Qué puedes hacer en Finova"
            className={`relative isolate flex-col justify-end overflow-hidden bg-[#1b1411] p-6 ${className}`}
        >
            {DIAPOSITIVAS.map((d, indice) => (
                <div
                    key={d.id}
                    aria-hidden
                    className={`absolute inset-0 -z-10 bg-no-repeat transition-opacity duration-700 ${indice === actual ? "opacity-100" : "opacity-0"}`}
                    style={{
                        backgroundImage: "linear-gradient(to top, rgb(20 17 15 / 0.55), transparent 55%), url(/landing/foto-fondo.webp)",
                        backgroundSize: `auto, ${d.encuadre.size}`,
                        backgroundPosition: `center, ${d.encuadre.position}`,
                    }}
                />
            ))}

            <div className="rounded-2xl bg-[rgb(20_17_15/0.55)] p-6 text-white backdrop-blur-md">
                <div className="flex items-center gap-2.5 font-display text-xl">
                    <LogoFinova fondo="oscuro" className="h-6 w-auto" />
                    Finova
                </div>

                {/* aria-live: quien usa lector de pantalla se entera del cambio
                    sin que le interrumpa lo que esté leyendo. */}
                <div aria-live="polite" className="mt-5">
                    <h2 className="font-display text-2xl font-medium leading-tight text-balance">
                        {diapositiva.titulo} <span className="text-white/70">{diapositiva.destacado}</span>
                    </h2>
                    <p className="mt-3 max-w-[46ch] text-[15px] leading-relaxed text-white/75 text-pretty">{diapositiva.descripcion}</p>
                </div>

                <div className="mt-6 flex gap-2">
                    {DIAPOSITIVAS.map((d, indice) => (
                        <button
                            key={d.id}
                            type="button"
                            onClick={() => setActual(indice)}
                            aria-label={`Ver diapositiva ${indice + 1} de ${DIAPOSITIVAS.length}`}
                            aria-current={indice === actual}
                            // py amplía el área de clic sin engrosar la barra.
                            className="flex-1 py-2"
                        >
                            <span className="block h-1 overflow-hidden rounded-full bg-white/20">
                                {indice === actual ? (
                                    <span
                                        data-progreso-carrusel
                                        className="block h-full origin-left animate-carrusel rounded-full bg-[var(--color-marker)]"
                                    />
                                ) : (
                                    indice < actual && <span className="block h-full rounded-full bg-white/60" />
                                )}
                            </span>
                        </button>
                    ))}
                </div>
            </div>
        </section>
    );
}
