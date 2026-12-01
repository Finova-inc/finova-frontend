import "@/components/landing/landing.css";

import { BentoInicio } from "@/components/landing/BentoInicio";
import { Confianza } from "@/components/landing/Confianza";
import { CopilotoSection } from "@/components/landing/CopilotoSection";
import { HeroSection } from "@/components/landing/HeroSection";
import { PricingSection } from "@/components/landing/PricingSection";
import { Preguntas } from "@/components/landing/Preguntas";
import { QueEsFinova } from "@/components/landing/QueEsFinova";
import { Razones } from "@/components/landing/Razones";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { SaltarAlContenido } from "@/components/ui/SaltarAlContenido";

/**
 * Página de inicio de Finova.
 *
 * Es solo una raíz de composición: ordena las secciones, cada una en su archivo.
 * Todo el CSS de la landing va bajo .lp (components/landing/landing.css) para no
 * filtrarse a las demás rutas. Casi todo es de servidor; solo HeaderScroll y
 * CarruselRazones son de cliente.
 *
 * El diseño es el de la maqueta aprobada. Quedan fuera, sin borrar sus archivos,
 * TrustSection y FaqSection (reemplazadas por Confianza y Preguntas), además de «Cómo funciona» (ComoFunciona, los tres pasos, que se retiró
 * por ahora), la demo animada, el carrusel de módulos, «Ventajas» y la «Qué es
 * Finova» anteriores.
 */
export default function LandingPage() {
    return (
        <div className="lp">
            <SaltarAlContenido destino="#contenido-principal" />
            <div className="marco">
                <SiteHeader />

                <main id="contenido-principal">
                    <HeroSection />

                    <div className="fondo">
                        <BentoInicio />
                        <section className="pasos" id="como-funciona">
                            <QueEsFinova />
                            <Razones />
                            <CopilotoSection />
                        </section>
                        <div className="crema">
                            <Confianza />
                            <PricingSection />
                            <Preguntas />
                        </div>
                    </div>
                </main>

                <SiteFooter />
            </div>
        </div>
    );
}
