/**
 * «Seguridad y datos»: cómo se cuidan los datos y dónde termina la responsabilidad
 * de Finova. Es lo primero que se pregunta un contador antes de entregar la
 * contabilidad de un cliente, así que la última tarjeta dice lo que Finova NO hace.
 *
 * Cada punto está respaldado en el código: aislamiento por empresa con un test en
 * el backend, auditoría con un interceptor global, contraseñas con bcrypt (costo
 * 12) y límite de intentos de acceso, sesión en cookie httpOnly. El cifrado en
 * reposo lo da el proveedor de la base de datos (Neon); conviene confirmarlo con
 * el equipo de infraestructura antes de publicar.
 */

const PUNTOS = [
    {
        titulo: "Datos aislados por empresa",
        texto: "Cada empresa vive en su propio espacio lógico. Un usuario de un estudio contable solo alcanza las empresas que tiene asignadas.",
    },
    {
        titulo: "Historial completo",
        texto: "Toda operación queda registrada con autor y fecha. Si una cifra cambió, se puede reconstruir cuándo y por quién.",
    },
    {
        titulo: "Acceso protegido",
        texto: "La información viaja por HTTPS y la base de datos la almacena cifrada. Las contraseñas nunca se guardan en texto plano y los intentos de acceso tienen límite.",
    },
    {
        titulo: "Tú declaras, no el sistema",
        texto: "Finova prepara y revisa la propuesta de F29, pero la presentación ante el SII siempre la haces tú. La decisión final es humana.",
    },
] as const;

export function Confianza() {
    return (
        <section className="confianza" id="seguridad">
            <div className="cabeza-seccion">
                <h2>Datos contables, tratados como tales</h2>
                <p>Cómo Finova cuida la información de tus clientes, y dónde termina su responsabilidad</p>
            </div>
            <ul className="garantias">
                {PUNTOS.map((punto) => (
                    <li key={punto.titulo}>
                        <h3>{punto.titulo}</h3>
                        <p>{punto.texto}</p>
                    </li>
                ))}
            </ul>
        </section>
    );
}
