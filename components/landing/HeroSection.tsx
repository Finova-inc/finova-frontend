/**
 * Portada de la landing.
 *
 * La foto va de fondo, detrás de todo: `escena` es la foto completa a todo el
 * ancho y `mesa` repite el escritorio en el lado izquierdo, donde la foto es
 * una ventana casi blanca. La banda oscura del bento la tapa hacia abajo.
 * Ambas son decorativas (aria-hidden). Los botones son maqueta: "Solicitar
 * demo" todavía no envía nada.
 */
export function HeroSection() {
    return (
        <section className="portada">
            <div className="fondo-foto" aria-hidden="true">
                <i className="escena" />
                <i className="mesa" />
            </div>
            <h1>
                Tu contabilidad al día, <br />
                cuadrada y sin digitar
            </h1>
            <p>Importa los archivos del SII, revisa tus asientos y prepara el F29 en el mismo lugar.</p>
            <div className="acciones">
                <a className="boton principal" href="#solicitar-demo">
                    Solicitar demo
                </a>
                <a className="boton segundo" href="#como-funciona">
                    Conocer Finova
                </a>
            </div>
        </section>
    );
}
