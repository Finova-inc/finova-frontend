import type { CSSProperties, ReactNode } from "react";

import { CarruselRazones, type DiapositivaRazon } from "@/components/landing/CarruselRazones";

/**
 * Las cuatro razones (Automatizado, Vigilado, Centralizado, Intuitivo) como
 * diapositivas: texto, una cifra de contexto y una animación corta dibujada en
 * CSS (landing.css), sin librerías ni imágenes.
 *
 * Las cifras describen el problema, no resultados de Finova; vienen de la
 * landing anterior, que las citaba con fuente (Automation Anywhere 2020,
 * Código Tributario art. 97 N°2, APQC). Aquí ya no se muestra la fuente, así
 * que conviene confirmarlas antes de publicar. La de 68 cuentas es propia: sale
 * de la plantilla del backend (cuentas-contables/plantillas/plan-base-pyme.ts).
 */

type Razon = {
    readonly id: string;
    readonly clase: string;
    readonly titulo: string;
    readonly texto: string;
    readonly cifra: string;
    readonly rotulo: string;
    readonly animacion: ReactNode;
};

/** Cada pliego parte de una esquina distinta (--x, --y, --r) y converge en el libro (--k). */
const PLIEGOS: ReadonlyArray<{ x: number; y: number; r: number }> = [
    { x: -150, y: -110, r: -8 },
    { x: 150, y: -100, r: 7 },
    { x: -140, y: 110, r: 6 },
    { x: 150, y: 105, r: -6 },
];

/** 0 = cuenta de grupo, 1 = cuenta de movimiento (sangría y color más suaves). */
const FILAS_PLAN = [0, 1, 1, 0, 1, 1] as const;

const RAZONES: readonly Razon[] = [
    {
        id: "automatizado",
        clase: "d-auto",
        titulo: "Automatizado",
        texto: "Finova toma tus documentos, propone la cuenta y arma el asiento. Tú revisas lo que antes se digitaba a mano.",
        cifra: "60 h",
        rotulo: "al mes se pierden en tareas fáciles de automatizar",
        animacion: (
            <div className="anim auto" aria-hidden="true">
                <div className="hoja">
                    <i />
                    <i />
                    <i />
                </div>
                <div className="asiento">
                    <b />
                    <b />
                    <b />
                </div>
                <span className="ok" />
            </div>
        ),
    },
    {
        id: "vigilado",
        clase: "d-vigil",
        titulo: "Vigilado",
        texto: "Finova revisa mientras trabajas y avisa las inconsistencias antes de cerrar el período",
        cifra: "30%",
        rotulo: "de multa máxima sobre el impuesto adeudado por declarar fuera de plazo",
        animacion: (
            <div className="anim vigil" aria-hidden="true">
                <div className="doc">
                    <i />
                    <i />
                    <i />
                    <i className="mal">
                        <u>!</u>
                    </i>
                    <i />
                </div>
                <div className="recorrido">
                    <span className="barrido" />
                </div>
            </div>
        ),
    },
    {
        id: "centralizado",
        clase: "d-centro",
        titulo: "Centralizado",
        texto: "Libros, períodos y plan de cuentas en un mismo sistema: no hay planillas que conciliar entre sí",
        cifra: "6 días",
        rotulo: "tarda la organización mediana en cerrar el mes",
        animacion: (
            <div className="anim centro" aria-hidden="true">
                {PLIEGOS.map((pliego, k) => (
                    <div
                        key={k}
                        className="pliego"
                        style={{ "--x": pliego.x, "--y": pliego.y, "--k": k, "--r": `${pliego.r}deg` } as CSSProperties}
                    />
                ))}
            </div>
        ),
    },
    {
        id: "intuitivo",
        clase: "d-intuit",
        titulo: "Intuitivo",
        texto: "Empiezas a registrar el primer día, sin armar el plan desde cero ni capacitaciones de tres días",
        cifra: "68 cuentas",
        rotulo: "listas en el plan de cuentas base",
        animacion: (
            <div className="anim intuit" aria-hidden="true">
                {FILAS_PLAN.map((nivel, k) => (
                    <div key={k} className={`fila n${nivel}`} style={{ "--d": `${(k * 0.35).toFixed(2)}s` } as CSSProperties}>
                        <s />
                        <em />
                    </div>
                ))}
                <span className="pildora">68 cuentas</span>
            </div>
        ),
    },
];

const DIAPOSITIVAS: readonly DiapositivaRazon[] = RAZONES.map((razon) => ({
    id: razon.id,
    nombre: razon.titulo,
    clase: razon.clase,
    texto: (
        <>
            <h3>{razon.titulo}</h3>
            <p>{razon.texto}</p>
            <div className="prueba">
                <strong>{razon.cifra}</strong>
                <span>{razon.rotulo}</span>
            </div>
        </>
    ),
    animacion: razon.animacion,
}));

export function Razones() {
    return <CarruselRazones diapositivas={DIAPOSITIVAS} />;
}
