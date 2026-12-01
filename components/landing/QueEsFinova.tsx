/**
 * «Qué es Finova»: tres frases grandes y, debajo, la explicación con dos cifras
 * de contexto sobre una foto de fondo propia (la franja con línea divisora).
 *
 * Las cifras describen el entorno, no resultados de Finova. Vienen de la landing
 * anterior, que las citaba con fuente (SII 2023 e INE 2025); aquí ya no se
 * muestra la fuente, así que conviene confirmarlas antes de publicar.
 */

const FRASES = [
    { antes: "Un sistema contable que se entiende ", destacado: "sin manual" },
    { antes: "Todo el trabajo del mes ", destacado: "en un solo lugar" },
    { antes: "Y la última palabra, ", destacado: "siempre tuya" },
] as const;

const CIFRAS = [
    { cifra: "+695 millones", texto: "de documentos tributarios electrónicos se emitieron en Chile durante 2023." },
    { cifra: "1,2 millones", texto: "de empresas activas en Chile en 2025, y el 91,8% son micro o pequeñas." },
] as const;

export function QueEsFinova() {
    return (
        <div className="quees">
            <h2 className="rotulo">Qué es Finova</h2>
            {FRASES.map((frase) => (
                <p key={frase.destacado} className="frase">
                    {frase.antes}
                    <span>{frase.destacado}</span>
                </p>
            ))}
            <div className="contexto">
                <p>
                    Finova reúne los módulos contables de una empresa en una sola plataforma. No reemplaza al contador: le devuelve las
                    horas que hoy se van en digitar.
                </p>
                {CIFRAS.map((dato) => (
                    <div key={dato.cifra} className="dimension">
                        <strong>{dato.cifra}</strong>
                        <span>{dato.texto}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
