import Link from "next/link";

import { HeaderScroll } from "@/components/landing/HeaderScroll";
import { LogoFinova } from "@/components/ui/LogoFinova";

/**
 * Barra superior de la landing.
 *
 * Es fija: transparente sobre la foto del inicio y, al bajar, HeaderScroll le
 * pone data-compact="true" y landing.css la dibuja de vidrio. Sigue siendo de
 * servidor; solo HeaderScroll, que recibe este marcado como `children`, es de cliente.
 *
 * Sin selector de tema: la landing es clara. El panel y el login conservan el suyo.
 */

const LINKS = [
    { href: "#contenido-principal", label: "Inicio", actual: true },
    { href: "#como-funciona", label: "Producto", actual: false },
    { href: "#seguridad", label: "Seguridad", actual: false },
    { href: "#precios", label: "Precios", actual: false },
    { href: "#preguntas", label: "Preguntas", actual: false },
] as const;

export function SiteHeader() {
    return (
        <HeaderScroll className="cabecera">
            <Link href="/" className="marca">
                <LogoFinova fondo="claro" />
                Finova
            </Link>

            <nav aria-label="Secciones">
                {LINKS.map((enlace) => (
                    <a key={enlace.href} href={enlace.href} aria-current={enlace.actual ? "page" : undefined}>
                        {enlace.label}
                    </a>
                ))}
            </nav>

            <Link href="/login" className="entrar">
                Entrar
            </Link>
        </HeaderScroll>
    );
}
