/**
 * «Copiloto»: el asistente de IA, explicado por lo que de verdad hace hoy.
 *
 * Todo sale de docs/MODULO-COPILOTO.md del backend: es un prototipo en beta, de
 * solo lectura (consulta, revisa y propone un asiento que la persona registra),
 * no manda RUT al proveedor del modelo y no guarda la conversación en el
 * servidor. Si cambia alguna de esas reglas, cambia este texto.
 *
 * El chat es una ilustración estática de ejemplo, sin animación a propósito: la
 * demo animada anterior hacía lenta la página. Las cifras de la respuesta son las
 * de la propuesta de F29 de la empresa de desarrollo que se muestra en el resto
 * de la landing (IVA a pagar + retención de honorarios = total a pagar).
 */

const CAPACIDADES = [
    { titulo: "Consulta", texto: "Libro mayor, balance, asientos, borradores y estado de los períodos, en lenguaje común." },
    { titulo: "Revisa", texto: "Busca saldos contrarios a su naturaleza y borradores que no cuadran, antes de cerrar el mes." },
    { titulo: "Propone", texto: "Arma un asiento y lo deja listo en el formulario. Lo registras tú." },
] as const;

export function CopilotoSection() {
    return (
        <div className="copiloto" id="copiloto">
            <div>
                <p className="rotulo">Copiloto de IA · En beta</p>
                <h2 className="titulo">Un asistente que lee tus libros, y nada más</h2>
                <p className="bajada">
                    Le preguntas por tus cifras y responde con los datos de la empresa que tienes abierta. Es de solo lectura: no registra
                    ni modifica nada por su cuenta.
                </p>
                <ul className="capacidades">
                    {CAPACIDADES.map((capacidad) => (
                        <li key={capacidad.titulo}>
                            <strong>{capacidad.titulo}</strong>
                            <span>{capacidad.texto}</span>
                        </li>
                    ))}
                </ul>
            </div>

            <figure className="chat" aria-label="Ejemplo de conversación con el copiloto">
                <p className="chat-cabeza">Copiloto · Ejemplo</p>
                <p className="burbuja pregunta">¿Cuánto tengo que pagar en el F29 de octubre?</p>
                <div className="burbuja respuesta">
                    <p>El total a pagar de octubre es $1.568.674. Se compone así:</p>
                    <dl>
                        <div>
                            <dt>IVA a pagar</dt>
                            <dd>$1.332.299</dd>
                        </div>
                        <div>
                            <dt>Retención de honorarios</dt>
                            <dd>$236.375</dd>
                        </div>
                        <div className="total">
                            <dt>Total a pagar</dt>
                            <dd>$1.568.674</dd>
                        </div>
                    </dl>
                </div>
                <p className="chat-pie">No envía RUT al proveedor del modelo, y la conversación queda solo en tu navegador.</p>
            </figure>
        </div>
    );
}
