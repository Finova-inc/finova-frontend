/**
 * «Preguntas frecuentes»: un acordeón con <details>, que trae teclado y lector de
 * pantalla sin JavaScript. Reemplaza a los testimonios de personas ficticias de la
 * landing anterior: aquí cada respuesta describe lo que el producto hace hoy, sin
 * citar a nadie.
 */

const PREGUNTAS = [
    {
        pregunta: "¿Finova presenta el F29 por mí?",
        respuesta: "No. Prepara la propuesta, la cruza con tu contabilidad y te avisa si algo no coincide. La revisas y la presentas tú en sii.cl.",
    },
    {
        pregunta: "¿Cómo entran mis documentos?",
        respuesta: "Importas tu libro de compras o de ventas del SII, en CSV o Excel. Antes de importar ves una revisión de lo que va a entrar, y nada llega al libro hasta que tú contabilizas.",
    },
    {
        pregunta: "¿El copiloto puede cambiar mi contabilidad?",
        respuesta: "No. Es de solo lectura: consulta, revisa y propone asientos, pero registrarlos siempre lo haces tú. Está en beta.",
    },
    {
        pregunta: "¿Mis datos se mezclan con los de otras empresas?",
        respuesta: "No. Cada empresa tiene sus datos aislados, y un usuario solo ve las empresas que tiene asignadas.",
    },
    {
        pregunta: "¿Puedo llevar varias empresas?",
        respuesta: "Sí. Cambias de empresa desde el panel, con roles y permisos por empresa. El plan Estudio incluye hasta 15.",
    },
    {
        pregunta: "¿Cuánto cuesta?",
        respuesta: "Los valores de la sección de precios son referenciales: el producto está en desarrollo y los definitivos se confirmarán antes del lanzamiento.",
    },
] as const;

export function Preguntas() {
    return (
        <section className="preguntas" id="preguntas">
            <div className="cabeza-preguntas">
                <h2>Preguntas frecuentes</h2>
                <p>Lo que suele preguntarse antes de pedir una demo</p>
            </div>
            <div className="faq">
                {PREGUNTAS.map((item) => (
                    <details key={item.pregunta}>
                        <summary>{item.pregunta}</summary>
                        <p>{item.respuesta}</p>
                    </details>
                ))}
            </div>
        </section>
    );
}
