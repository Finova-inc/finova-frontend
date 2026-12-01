import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";

import { AvisoSesionExpirada } from "@/components/login/AvisoSesionExpirada";
import { CarruselLogin } from "@/components/login/CarruselLogin";
import { LoginForm } from "@/components/login/LoginForm";
import { Icon } from "@/components/ui/Icon";
import { SaltarAlContenido } from "@/components/ui/SaltarAlContenido";
import { LogoFinova } from "@/components/ui/LogoFinova";

export const metadata: Metadata = {
    title: "Entrar",
    description: "Accede a tu cuenta de Finova.",
    // Una página de acceso no aporta nada en resultados de búsqueda y su
    // presencia en un índice solo facilita el reconocimiento automatizado.
    robots: {
        index: false,
        follow: false,
    },
};

/**
 * Página de acceso.
 *
 * Una tarjeta redondeada sobre un fondo suave: a la izquierda la vitrina
 * (CarruselLogin), una foto de contabilidad con un carrusel de lo que hace
 * Finova; a la derecha el formulario, centrado. Siempre es claro y no tiene selector de tema.
 *
 * En móvil y tablet la vitrina se oculta y la tarjeta ocupa toda la pantalla: la
 * vitrina empujaría el formulario fuera de la vista, y el formulario es lo único
 * que la persona vino a hacer. No hay acceso con redes sociales ni registro: las
 * cuentas las crea el equipo de Finova.
 *
 * Es fija: ocupa exactamente la ventana y no se desplaza. Si la ventana es baja,
 * el contenido del formulario se achica (.login-contenido en globals.css).
 *
 * Es un componente de SERVIDOR: lo interactivo vive en LoginForm, ThemeToggle
 * y CarruselLogin.
 */
export default function LoginPage() {
    return (
        <main className="solo-claro flex h-dvh items-center justify-center overflow-hidden bg-[var(--surface)] text-[var(--foreground)] [color-scheme:light] lg:bg-gradient-to-br lg:from-[#f6e8d9] lg:via-[#fbf3ea] lg:to-[#ecd9c6] lg:p-8">
            <SaltarAlContenido destino="#contenido-principal" />
            <div className="flex h-full w-full bg-[var(--surface)] lg:h-[min(44rem,100%)] lg:max-w-[68rem] lg:overflow-hidden lg:rounded-[1.75rem] lg:shadow-[0_30px_60px_-30px_rgb(20_17_15/0.35)]">
            <CarruselLogin className="hidden lg:flex lg:flex-1" />
            {/* =========================================================
                Panel del formulario.
                ========================================================= */}
            <section className="flex min-h-0 min-w-0 flex-1 flex-col px-6 py-6 sm:px-10 lg:py-8">
                <header className="flex items-start justify-center">
                    <Link
                        href="/"
                        className="flex w-fit items-center gap-3 font-display text-[28px] font-bold tracking-tight sm:text-[30px]"
                    >
                        <LogoFinova className="h-10 w-auto" />
                        Finova
                    </Link>
                </header>

                <div id="contenido-principal" className="flex min-h-0 flex-1 items-center justify-center">
                <div className="login-contenido mx-auto flex w-full max-w-[25rem] animate-fade-up flex-col justify-center">
                    <h1 className="text-center font-display text-3xl font-bold tracking-tight">
                        Bienvenido a Finova
                    </h1>

                    <p className="mt-3 mb-10 text-center text-[15px] leading-relaxed text-[var(--foreground-muted)]">
                        Ingresa con tu RUT y contraseña para continuar.
                    </p>

                    <Suspense fallback={null}>
                        <AvisoSesionExpirada />
                    </Suspense>

                    {/* useSearchParams() dentro de LoginForm obliga a este
                        límite de Suspense para poder prerenderizar la página. */}
                    <Suspense fallback={null}>
                        <LoginForm />
                    </Suspense>

                    {/* Sin enlace de registro: las cuentas las crea el
                        equipo de Finova, que registra el RUT de cada contador. */}
                </div>
                </div>

                <footer className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[13px] text-[var(--foreground-muted)]">
                    <span>© {new Date().getFullYear()} Finova</span>
                    <span className="flex items-center gap-1.5">
                        <Icon name="shield" className="size-3.5" />
                        Conexión cifrada
                    </span>
                </footer>
            </section>
            </div>
        </main>
    );
}
