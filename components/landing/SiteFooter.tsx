import Link from "next/link";

import { LogoFinova } from "@/components/ui/LogoFinova";

/**
 * Pie de la landing.
 *
 * Oscuro y con la misma curva superior de la banda del inicio. Arriba, contacto
 * y tres columnas; luego una línea con «Solicitar demo»; abajo, el copyright y
 * la marca gigante, recortada.
 *
 * Los módulos y los documentos legales se muestran como texto, no como enlaces:
 * esas páginas todavía no existen y la versión anterior enlazaba rutas que
 * daban 404. El correo es provisional, como en la landing original. No hay redes
 * sociales, dirección ni teléfono porque no hay datos reales.
 */

const PRODUCTO = [
    { href: "#contenido-principal", label: "Inicio" },
    { href: "#como-funciona", label: "Qué es Finova" },
    { href: "#seguridad", label: "Seguridad" },
    { href: "#precios", label: "Precios" },
    { href: "#preguntas", label: "Preguntas" },
] as const;

const MODULOS = ["Importación del SII", "Libros contables", "Formulario 29", "Auditoría"] as const;

const LEGAL = ["Política de privacidad", "Términos y condiciones", "Política de cookies", "Tratamiento de datos"] as const;

export function SiteFooter() {
    return (
        <footer className="pie">
            <div className="pie-arriba">
                <div className="pie-contacto">
                    <Link href="/" className="marca">
                        <LogoFinova fondo="oscuro" />
                        Finova
                    </Link>
                    <p>Sistema contable en línea para empresas y contadores en Chile</p>
                    <a className="correo" href="mailto:contacto@finova.cl">
                        contacto@finova.cl
                    </a>
                </div>
                <nav className="pie-columnas" aria-label="Pie de página">
                    <div>
                        <h2>Producto</h2>
                        <ul>
                            {PRODUCTO.map((enlace) => (
                                <li key={enlace.href}>
                                    <a href={enlace.href}>{enlace.label}</a>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h2>Módulos</h2>
                        <ul>
                            {MODULOS.map((modulo) => (
                                <li key={modulo}>{modulo}</li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h2>Legal</h2>
                        <ul>
                            {LEGAL.map((documento) => (
                                <li key={documento}>{documento}</li>
                            ))}
                        </ul>
                    </div>
                </nav>
            </div>
            <div className="pie-linea">
                <a className="boton principal" href="#solicitar-demo">
                    Solicitar demo
                </a>
            </div>
            <div className="pie-abajo">
                <p>© {new Date().getFullYear()} Finova. Todos los derechos reservados.</p>
                <p className="pronto">Las páginas legales estarán disponibles antes del lanzamiento</p>
            </div>
            <div className="pie-marca" aria-hidden="true">
                Finova
            </div>
        </footer>
    );
}
