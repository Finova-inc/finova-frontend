import Image from "next/image";

/**
 * Bento de entrada, sobre la banda oscura: cuatro tarjetas con capturas del
 * panel (empresa de desarrollo, datos ficticios) y dos datos de ejemplo.
 *
 * Las cifras de «Cada asiento, cuadrado» y del F29 son de ejemplo, no de un
 * cliente. Las tarjetas entran una vez al cargar, con un desfase corto (landing.css).
 */
export function BentoInicio() {
    return (
        <section className="bento">
            <article className="bloque importa">
                <div className="hoja">
                    <Image src="/landing/documentos.webp" alt="Lista de documentos de compra en Finova" width={1988} height={1358} sizes="600px" />
                </div>
                <div>
                    <h2>Importa desde el SII</h2>
                    <p>Sube tu libro de compras o ventas y revísalo antes de importarlo</p>
                </div>
            </article>

            <article className="bloque libros">
                <div className="texto">
                    <h2>
                        Tus libros,
                        <br />a la vista
                    </h2>
                    <p>Ingresos, gastos y resultado de cada mes, calculados desde tu libro contable</p>
                </div>
                <div className="ventana">
                    <div className="barra" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                    </div>
                    <Image src="/landing/panel.webp" alt="Gráfico de ingresos y gastos del panel de Finova" width={1048} height={876} sizes="360px" />
                </div>
            </article>

            <article className="bloque dato">
                <h2>Cada asiento, cuadrado</h2>
                <div className="cuadre">
                    <p>
                        <span>Debe</span>
                        <strong>$850.000</strong>
                    </p>
                    <span aria-hidden="true">=</span>
                    <p>
                        <span>Haber</span>
                        <strong>$850.000</strong>
                    </p>
                    <svg viewBox="0 0 32 32" role="img" aria-label="Cuadrado">
                        <circle cx="16" cy="16" r="16" fill="#1f8a5b" />
                        <path d="m9 16.5 4.5 4.5L23 11.5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </div>
            </article>

            <article className="bloque dato">
                <h2>F29 de octubre: total a pagar</h2>
                <strong className="cifra">$1.568.674</strong>
                <p>Vence el 20 del mes siguiente</p>
            </article>
        </section>
    );
}
