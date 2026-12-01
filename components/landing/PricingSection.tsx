/**
 * «Precios»: tres planes en tarjetas de vidrio con esquinas rectas, sobre crema.
 *
 * Los valores están en pesos chilenos y son referenciales, algo que se dice en
 * la propia sección: el producto está en desarrollo y publicarlos como
 * definitivos sería faltar a la verdad. El plan recomendado es el único bloque
 * oscuro. «Solicitar demo» todavía no envía nada (maqueta).
 */

type Plan = {
    readonly nombre: string;
    readonly precio: string;
    readonly periodo: string;
    readonly para: string;
    readonly items: readonly string[];
    readonly destacado: boolean;
    readonly cta: string;
    readonly href: string;
};

const PLANES: readonly Plan[] = [
    {
        nombre: "Independiente",
        precio: "$ 19.900",
        periodo: "al mes",
        para: "Para quien lleva su propia contabilidad.",
        items: ["Una empresa", "Importación de DTE desde el SII", "Propuesta de F29", "Libros de compra y venta", "Soporte por correo"],
        destacado: false,
        cta: "Solicitar demo",
        href: "#solicitar-demo",
    },
    {
        nombre: "Estudio",
        precio: "$ 49.900",
        periodo: "al mes",
        para: "Para contadores con cartera de clientes.",
        items: ["Hasta 15 empresas", "Todo lo del plan Independiente", "Detección de inconsistencias", "Roles y permisos por empresa", "Auditoría y trazabilidad"],
        destacado: true,
        cta: "Solicitar demo",
        href: "#solicitar-demo",
    },
    {
        nombre: "Corporativo",
        precio: "A conversar",
        periodo: "",
        para: "Para empresas con volumen y reglas propias.",
        items: ["Empresas ilimitadas", "Todo lo del plan Estudio", "Integraciones a medida", "Reglas tributarias propias", "Acompañamiento en la puesta en marcha"],
        destacado: false,
        cta: "Hablemos",
        href: "mailto:contacto@finova.cl",
    },
];

export function PricingSection() {
    return (
        <section className="precios" id="precios">
            <div className="cabeza-seccion">
                <h2>Un plan por tamaño, sin letra chica</h2>
                <p>Valores en pesos chilenos</p>
            </div>
            <div className="planes">
                {PLANES.map((plan) => (
                    <article key={plan.nombre} className={plan.destacado ? "plan destacado" : "plan"}>
                        {plan.destacado && <span className="recomendado">Recomendado</span>}
                        <h3>{plan.nombre}</h3>
                        <p className="para">{plan.para}</p>
                        <p className="precio">
                            <strong>{plan.precio}</strong>
                            {plan.periodo && <small>{plan.periodo}</small>}
                        </p>
                        <ul>
                            {plan.items.map((item) => (
                                <li key={item}>{item}</li>
                            ))}
                        </ul>
                        <a className={`boton ${plan.destacado ? "principal" : "segundo"}`} href={plan.href}>
                            {plan.cta}
                        </a>
                    </article>
                ))}
            </div>
            <p className="aviso-precios">
                Precios referenciales. Finova está en desarrollo y los valores definitivos se confirmarán antes del lanzamiento.
            </p>
        </section>
    );
}
