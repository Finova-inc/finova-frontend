/* ============================================================================
   /dashboard/core-contable — Libro diario.

   Dos vistas de los mismos comprobantes:
   - Comprobantes: listado paginado con filtros, para encontrar un asiento.
   - Libro diario: el libro tal como lo exige el art. 27 del Codigo de
     Comercio, "por orden cronologico y dia por dia", con el resumen diario del
     formato de libros electronicos del SII. Es la vista que se imprime.

   Server Component: la cookie de sesion es httpOnly y solo se lee aqui. Los
   filtros son un <form method="get">: funcionan sin JavaScript y quedan en la
   URL, asi que un filtro se puede compartir o recargar.
   ========================================================================== */

import Link from "next/link";
import { redirect } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { Panel, PanelCabecera } from "@/components/ui/Panel";
import {
    ApiError,
    asientosApi,
    borradoresApi,
    cuentasApi,
    periodosApi,
    type AsientoBorrador,
    type AsientoListado,
    type LibroDiario,
    type Paginado,
    type TipoComprobante,
} from "@/lib/api";
import {
    NOMBRE_TIPO_COMPROBANTE,
    formatearCLP,
    formatearComprobante,
    formatearFechaContable,
    formatearFechaLarga,
    formatearRut,
    hoyEnChile,
    nombrePeriodo,
} from "@/lib/formato";
import { tieneMonto } from "@/lib/decimal";
import { puedeRevertir } from "@/lib/reversion";
import { exigirTokenSesion, obtenerRolDelToken, puedeRegistrar } from "@/lib/session";
import { BotonImprimir } from "./BotonImprimir";
import { DialogoRevertir } from "./DialogoRevertir";
import { Aviso, CLASES_TH, EnlaceAccion, Encabezado, EstadoEnLibro } from "./partes";

export const dynamic = "force-dynamic";
export const metadata = { title: "Libro diario" };

type Parametros = Record<string, string | string[] | undefined>;

const PATRON_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const PATRON_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TIPOS: readonly TipoComprobante[] = ["I", "E", "T"];
const RUTA = "/dashboard/core-contable";

const CLASES_CAMPO =
    "rounded-lg border border-[var(--border-strong)] bg-[var(--background)] px-3 py-1.5 text-[13px] text-[var(--foreground)]";

function texto(parametros: Parametros, clave: string): string | undefined {
    const valor = parametros[clave];
    return typeof valor === "string" && valor.trim() !== "" ? valor.trim() : undefined;
}

/** Arma una URL del libro conservando los filtros vigentes. */
function urlCon(parametros: Parametros, cambios: Record<string, string | number | undefined>): string {
    const url = new URLSearchParams();
    for (const [clave, valor] of Object.entries({ ...parametros, ...cambios })) {
        if (typeof valor === "string" || typeof valor === "number") {
            if (String(valor) !== "") url.set(clave, String(valor));
        }
    }
    const consulta = url.toString();
    return consulta ? `${RUTA}?${consulta}` : RUTA;
}

export default async function LibroDiarioPage({
    searchParams,
}: {
    searchParams: Promise<Parametros>;
}) {
    const token = await exigirTokenSesion();
    const rol = await obtenerRolDelToken();
    const parametros = await searchParams;

    const vista = texto(parametros, "vista") === "libro" ? "libro" : "comprobantes";
    const hoy = hoyEnChile();
    const [anioHoy, mesHoy] = hoy.split("-").map(Number);
    const inicioDelMes = `${hoy.slice(0, 8)}01`;

    const desde = texto(parametros, "desde");
    const hasta = texto(parametros, "hasta");
    const tipo = texto(parametros, "tipo");
    const cuenta = texto(parametros, "cuenta");
    const filtros = {
        desde: desde && PATRON_FECHA.test(desde) ? desde : undefined,
        hasta: hasta && PATRON_FECHA.test(hasta) ? hasta : undefined,
        tipo: TIPOS.includes(tipo as TipoComprobante) ? (tipo as TipoComprobante) : undefined,
        // Llega desde el plan de cuentas ("Asientos" de una cuenta) o desde una
        // línea de un asiento. Solo el listado filtra por cuenta: el libro
        // diario es el libro completo del período.
        id_cuenta: vista === "comprobantes" && cuenta && PATRON_UUID.test(cuenta) ? cuenta : undefined,
        texto: texto(parametros, "texto")?.slice(0, 100),
        pagina: Math.max(1, Number.parseInt(texto(parametros, "pagina") ?? "1", 10) || 1),
    };
    // El libro siempre pide un rango: por defecto, el mes en curso.
    const rangoLibro = { desde: filtros.desde ?? inicioDelMes, hasta: filtros.hasta ?? hoy };

    const opciones = { token, cache: "no-store" } as const;
    const [cuentas, periodos, borradores, listado, libro] = await Promise.allSettled([
        cuentasApi.listar(opciones),
        periodosApi.listar(opciones),
        borradoresApi.listar(opciones),
        vista === "comprobantes" ? asientosApi.listar(filtros, opciones) : Promise.resolve(null),
        vista === "libro"
            ? asientosApi.libroDiario(rangoLibro.desde, rangoLibro.hasta, opciones)
            : Promise.resolve(null),
    ]);

    const resultados = [cuentas, periodos, borradores, listado, libro];
    if (resultados.some((r) => r.status === "rejected" && r.reason instanceof ApiError && r.reason.status === 401)) {
        redirect("/login");
    }
    // Una página que no existe (?pagina=5 con 21 comprobantes) lleva a la última en vez de mostrar «201–200 de 21» y una tabla vacía.
    if (vista === "comprobantes" && listado.status === "fulfilled" && listado.value) {
        const { total, por_pagina, items } = listado.value;
        if (total > 0 && items.length === 0) {
            const ultima = Math.max(1, Math.ceil(total / por_pagina));
            redirect(urlCon(parametros, { pagina: ultima > 1 ? ultima : undefined }));
        }
    }

    const principal = vista === "libro" ? libro : listado;
    const errorPrincipal =
        principal.status === "rejected"
            ? principal.reason instanceof ApiError && principal.reason.status === 400
                ? "Revisa el rango de fechas: el libro diario se consulta en rangos de hasta un año."
                : "No pudimos cargar el libro diario. Si el servidor estaba inactivo puede tardar unos segundos en despertar: recarga la página."
            : null;

    const puede = puedeRegistrar(rol);
    const hayCuentas = cuentas.status === "fulfilled" && cuentas.value.some((c) => c.is_active);
    const periodoActual =
        periodos.status === "fulfilled"
            ? periodos.value.find((p) => p.anio === anioHoy && p.mes === mesHoy) ?? null
            : undefined;
    const listaBorradores = borradores.status === "fulfilled" ? borradores.value : [];
    const cuentaFiltrada =
        filtros.id_cuenta && cuentas.status === "fulfilled"
            ? (cuentas.value.find((c) => c.id_cuenta === filtros.id_cuenta) ?? null)
            : null;
    // Empresa sin un solo asiento: en vez de "no hay comprobantes", los pasos
    // para llegar al primero.
    const sinFiltros = !filtros.desde && !filtros.hasta && !filtros.tipo && !filtros.texto && !filtros.id_cuenta;
    const primerosPasos =
        vista === "comprobantes" &&
        sinFiltros &&
        listado.status === "fulfilled" &&
        listado.value !== null &&
        listado.value.total === 0 &&
        listaBorradores.length === 0;

    return (
        <div className="flex flex-col gap-4">
            <Encabezado
                titulo="Libro diario"
                descripcion="Comprobantes contables de la empresa por orden cronológico y día por día (art. 27 del Código de Comercio). Un asiento contabilizado no se modifica ni se elimina: se corrige con una reversión."
                acciones={
                    puede && hayCuentas ? (
                        <EnlaceAccion href={`${RUTA}/nuevo`}>
                            <Icon name="plus" className="size-4" />
                            Nuevo asiento
                        </EnlaceAccion>
                    ) : undefined
                }
            />

            {cuentas.status === "fulfilled" && !hayCuentas && !primerosPasos ? (
                <Aviso tono="aviso">
                    <p className="font-medium">Primero, el plan de cuentas.</p>
                    <p className="mt-1">
                        La empresa todavía no tiene cuentas activas, así que no hay a qué imputar un asiento.
                    </p>
                    <div className="mt-3">
                        <EnlaceAccion href="/dashboard/plan-cuentas">Ir al plan de cuentas</EnlaceAccion>
                    </div>
                </Aviso>
            ) : null}

            {primerosPasos ? null : periodoActual === null ? (
                <Aviso tono="aviso">
                    <span className="capitalize">{nombrePeriodo(anioHoy, mesHoy)}</span> no tiene un período
                    abierto: no se pueden registrar asientos con fecha de este mes.{" "}
                    <Link href="/dashboard/periodos" className="font-medium underline underline-offset-4">
                        Abrir el período
                    </Link>
                </Aviso>
            ) : periodoActual?.estado === "cerrado" ? (
                <Aviso tono="neutro">
                    <Icon name="lock" className="mr-1.5 inline size-4 align-[-2px]" />
                    El período de <span className="capitalize">{nombrePeriodo(anioHoy, mesHoy)}</span> está
                    cerrado y no admite asientos.
                </Aviso>
            ) : null}

            <nav aria-label="Vistas del libro" className="no-imprimir flex gap-1 border-b border-[var(--border-subtle)]">
                {(["comprobantes", "libro"] as const).map((opcion) => (
                    <Link
                        key={opcion}
                        href={urlCon({}, { vista: opcion === "libro" ? "libro" : undefined })}
                        aria-current={vista === opcion ? "page" : undefined}
                        className={`-mb-px border-b-2 px-3 py-2 text-[13px] font-medium ${
                            vista === opcion
                                ? "border-[var(--accent)] text-[var(--foreground)]"
                                : "border-transparent text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
                        }`}
                    >
                        {opcion === "libro" ? "Libro diario" : "Comprobantes"}
                    </Link>
                ))}
            </nav>

            <form method="get" action={RUTA} className="no-imprimir flex flex-wrap items-end gap-3">
                {vista === "libro" ? <input type="hidden" name="vista" value="libro" /> : null}
                {filtros.id_cuenta ? <input type="hidden" name="cuenta" value={filtros.id_cuenta} /> : null}
                <label className="flex flex-col gap-1 text-[12px] text-[var(--foreground-muted)]">
                    Desde
                    <input
                        type="date"
                        name="desde"
                        defaultValue={vista === "libro" ? rangoLibro.desde : filtros.desde}
                        className={`tabular ${CLASES_CAMPO}`}
                    />
                </label>
                <label className="flex flex-col gap-1 text-[12px] text-[var(--foreground-muted)]">
                    Hasta
                    <input
                        type="date"
                        name="hasta"
                        defaultValue={vista === "libro" ? rangoLibro.hasta : filtros.hasta}
                        className={`tabular ${CLASES_CAMPO}`}
                    />
                </label>
                {vista === "comprobantes" ? (
                    <>
                        <label className="flex flex-col gap-1 text-[12px] text-[var(--foreground-muted)]">
                            Tipo
                            <select name="tipo" defaultValue={filtros.tipo ?? ""} className={CLASES_CAMPO}>
                                <option value="">Todos</option>
                                {TIPOS.map((t) => (
                                    <option key={t} value={t}>
                                        {NOMBRE_TIPO_COMPROBANTE[t]}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className="flex min-w-48 flex-1 flex-col gap-1 text-[12px] text-[var(--foreground-muted)]">
                            Glosa
                            <input
                                type="search"
                                name="texto"
                                defaultValue={filtros.texto}
                                placeholder="Buscar en la glosa…"
                                className={CLASES_CAMPO}
                            />
                        </label>
                    </>
                ) : null}
                <button
                    type="submit"
                    className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-1.5 text-[13px] font-medium hover:bg-[var(--background-raised)]"
                >
                    Filtrar
                </button>
                <Link
                    href={urlCon({}, { vista: vista === "libro" ? "libro" : undefined })}
                    className="py-1.5 text-[13px] text-[var(--foreground-muted)] underline-offset-4 hover:underline"
                >
                    Limpiar
                </Link>
                {vista === "libro" ? (
                    <div className="ml-auto">
                        <BotonImprimir texto="Imprimir libro" />
                    </div>
                ) : null}
            </form>

            {filtros.id_cuenta ? (
                <div className="no-imprimir flex flex-wrap items-center gap-2 text-[13px]">
                    <span className="text-[var(--foreground-muted)]">Asientos que mueven</span>
                    <span className="rounded-md bg-[var(--background-raised)] px-2 py-1 font-medium">
                        {cuentaFiltrada ? (
                            <>
                                <span className="tabular">{cuentaFiltrada.codigo}</span> · {cuentaFiltrada.nombre}
                            </>
                        ) : (
                            "una cuenta"
                        )}
                    </span>
                    <Link
                        href={urlCon(parametros, { cuenta: undefined, pagina: undefined })}
                        className="text-[var(--foreground-muted)] underline-offset-4 hover:underline"
                    >
                        Quitar filtro
                    </Link>
                </div>
            ) : null}

            {errorPrincipal ? (
                <Aviso tono="critico">{errorPrincipal}</Aviso>
            ) : primerosPasos ? (
                <PrimerosPasos
                    hayCuentas={hayCuentas}
                    periodoAbierto={periodoActual?.estado === "abierto"}
                    mesEnCurso={nombrePeriodo(anioHoy, mesHoy)}
                    puede={puede}
                />
            ) : vista === "comprobantes" && listado.status === "fulfilled" && listado.value ? (
                <TablaComprobantes pagina={listado.value} parametros={parametros} rol={rol} hoy={hoy} />
            ) : vista === "libro" && libro.status === "fulfilled" && libro.value ? (
                <VistaLibro libro={libro.value} rol={rol} hoy={hoy} />
            ) : null}

            {listaBorradores.length > 0 ? <ListaBorradores borradores={listaBorradores} /> : null}
        </div>
    );
}

function TablaComprobantes({
    pagina,
    parametros,
    rol,
    hoy,
}: {
    readonly pagina: Paginado<AsientoListado>;
    readonly parametros: Parametros;
    readonly rol: number | null;
    readonly hoy: string;
}) {
    if (pagina.total === 0) {
        return (
            <Aviso>
                No hay comprobantes con estos filtros. Los asientos aparecen aquí al contabilizarlos.
            </Aviso>
        );
    }

    const primero = (pagina.pagina - 1) * pagina.por_pagina + 1;
    const ultimo = primero + pagina.items.length - 1;
    const hayAnterior = pagina.pagina > 1;
    const haySiguiente = ultimo < pagina.total;

    return (
        <Panel sinRelleno>
            <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse text-left text-[13px]">
                    <thead className="border-b border-[var(--border-subtle)]">
                        <tr>
                            <th scope="col" className={CLASES_TH}>N°</th>
                            <th scope="col" className={CLASES_TH}>Fecha</th>
                            <th scope="col" className={CLASES_TH}>Tipo</th>
                            <th scope="col" className={CLASES_TH}>Glosa</th>
                            <th scope="col" className={`${CLASES_TH} text-right`}>Valor</th>
                            <th scope="col" className={CLASES_TH}>Estado</th>
                            {puedeRegistrar(rol) ? (
                                <th scope="col" className={`${CLASES_TH} no-imprimir`}>
                                    <span className="sr-only">Acciones</span>
                                </th>
                            ) : null}
                        </tr>
                    </thead>
                    <tbody>
                        {pagina.items.map((asiento) => (
                            <tr key={asiento.id_asiento} className="border-b border-[var(--border-subtle)] last:border-0">
                                <td className="whitespace-nowrap px-4 py-2.5">
                                    <Link
                                        href={`${RUTA}/${asiento.id_asiento}`}
                                        className="tabular font-medium text-[var(--accent-text)] underline-offset-4 hover:underline"
                                    >
                                        {formatearComprobante(asiento.tipo_comprobante, asiento.numero, asiento.anio)}
                                    </Link>
                                </td>
                                <td className="tabular whitespace-nowrap px-4 py-2.5">{formatearFechaContable(asiento.fecha_contable)}</td>
                                <td className="px-4 py-2.5 text-[var(--foreground-muted)]">
                                    {NOMBRE_TIPO_COMPROBANTE[asiento.tipo_comprobante]}
                                </td>
                                <td className="max-w-[340px] truncate px-4 py-2.5" title={asiento.glosa}>
                                    {asiento.glosa}
                                </td>
                                <td className="tabular px-4 py-2.5 text-right">{formatearCLP(asiento.valor_comprobante)}</td>
                                <td className="px-4 py-2.5">
                                    <EstadoEnLibro asiento={asiento} />
                                </td>
                                {puedeRegistrar(rol) ? (
                                    <td className="no-imprimir px-4 py-2.5">
                                        {puedeRevertir(rol, asiento) ? (
                                            <DialogoRevertir
                                                idAsiento={asiento.id_asiento}
                                                comprobante={formatearComprobante(asiento.tipo_comprobante, asiento.numero, asiento.anio)}
                                                fechaMinima={asiento.fecha_contable}
                                                hoy={hoy}
                                                etiqueta="Revertir"
                                                flotante
                                            />
                                        ) : null}
                                    </td>
                                ) : null}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="no-imprimir flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] px-4 py-3 text-[13px] text-[var(--foreground-muted)]">
                <span className="tabular">
                    {primero}–{ultimo} de {pagina.total}
                </span>
                <span className="flex gap-3">
                    {hayAnterior ? (
                        <Link href={urlCon(parametros, { pagina: pagina.pagina - 1 })} className="font-medium text-[var(--foreground)] hover:underline">
                            Anterior
                        </Link>
                    ) : null}
                    {haySiguiente ? (
                        <Link href={urlCon(parametros, { pagina: pagina.pagina + 1 })} className="font-medium text-[var(--foreground)] hover:underline">
                            Siguiente
                        </Link>
                    ) : null}
                </span>
            </div>
        </Panel>
    );
}

/**
 * El libro diario: cada dia con su resumen (comprobantes, movimientos y suma,
 * como el "Resumen Diario" del formato LCE del SII) y cada comprobante con
 * sus lineas.
 */
function VistaLibro({ libro, rol, hoy }: { readonly libro: LibroDiario; readonly rol: number | null; readonly hoy: string }) {
    const periodoImpreso = `${formatearFechaContable(libro.desde)} al ${formatearFechaContable(libro.hasta)}`;

    if (libro.dias.length === 0) {
        return <Aviso>No hay comprobantes entre el {periodoImpreso}.</Aviso>;
    }

    return (
        <Panel sinRelleno>
            <div className="px-4 pt-4">
                <PanelCabecera titulo={`Libro diario del ${periodoImpreso}`} nota="Montos en pesos chilenos" />
            </div>
            <div className="overflow-x-auto pt-2">
                <table className="w-full min-w-[760px] border-collapse text-left text-[13px]">
                    <thead className="border-b border-[var(--border-subtle)]">
                        <tr>
                            <th scope="col" className={CLASES_TH}>Cuenta</th>
                            <th scope="col" className={CLASES_TH}>Detalle</th>
                            <th scope="col" className={CLASES_TH}>RUT</th>
                            <th scope="col" className={`${CLASES_TH} text-right`}>Debe</th>
                            <th scope="col" className={`${CLASES_TH} text-right`}>Haber</th>
                        </tr>
                    </thead>
                    {libro.dias.map((dia) => (
                        <tbody key={dia.fecha} className="break-inside-avoid-page">
                            <tr className="bg-[var(--background-raised)]">
                                <th scope="rowgroup" colSpan={5} className="px-4 py-2 text-[13px] font-semibold">
                                    <span className="tabular">{formatearFechaContable(dia.fecha)}</span>
                                    <span className="ml-3 font-normal text-[var(--foreground-muted)]">
                                        {dia.cantidad_comprobantes}{" "}
                                        {dia.cantidad_comprobantes === 1 ? "comprobante" : "comprobantes"} ·{" "}
                                        {dia.cantidad_movimientos} movimientos · {formatearCLP(dia.suma_valor)}
                                    </span>
                                </th>
                            </tr>
                            {dia.comprobantes.map((comprobante) => (
                                <FilasComprobante
                                    key={comprobante.id_asiento}
                                    comprobante={comprobante}
                                    desde={libro.desde}
                                    hasta={libro.hasta}
                                    rol={rol}
                                    hoy={hoy}
                                />
                            ))}
                        </tbody>
                    ))}
                    <tfoot>
                        <tr>
                            <td colSpan={3} className="border-t-2 border-[var(--border-strong)] px-4 py-3 font-semibold">
                                Totales · {libro.totales.cantidad_comprobantes} comprobantes ·{" "}
                                {libro.totales.cantidad_movimientos} movimientos
                            </td>
                            <td className="tabular border-t-2 border-[var(--border-strong)] px-4 py-3 text-right font-semibold">
                                {formatearCLP(libro.totales.total_debe)}
                            </td>
                            <td className="tabular border-t-2 border-[var(--border-strong)] px-4 py-3 text-right font-semibold">
                                {formatearCLP(libro.totales.total_haber)}
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </Panel>
    );
}

function FilasComprobante({
    comprobante,
    desde,
    hasta,
    rol,
    hoy,
}: {
    readonly comprobante: LibroDiario["dias"][number]["comprobantes"][number];
    /** El rango del libro que se está mirando: el mayor se abre con el mismo. */
    readonly desde: string;
    readonly hasta: string;
    readonly rol: number | null;
    readonly hoy: string;
}) {
    const citado = formatearComprobante(comprobante.tipo_comprobante, comprobante.numero, comprobante.anio);
    return (
        <>
            <tr>
                <td colSpan={5} className="px-4 pt-3 pb-1 text-[13px]">
                    <Link
                        href={`${RUTA}/${comprobante.id_asiento}`}
                        className="tabular font-semibold text-[var(--accent-text)] underline-offset-4 hover:underline"
                    >
                        {citado}
                    </Link>
                    <span className="ml-2 text-[var(--foreground-muted)]">{comprobante.glosa}</span>
                    <span className="ml-3 align-middle">
                        <EstadoEnLibro asiento={comprobante} />
                    </span>
                    {puedeRevertir(rol, comprobante) ? (
                        <div className="no-imprimir ml-3 inline-block align-middle">
                            <DialogoRevertir
                                idAsiento={comprobante.id_asiento}
                                comprobante={citado}
                                fechaMinima={comprobante.fecha_contable}
                                hoy={hoy}
                                etiqueta="Revertir"
                                flotante
                            />
                        </div>
                    ) : null}
                </td>
            </tr>
            {comprobante.movimientos.map((movimiento) => (
                <tr key={movimiento.id_movimiento} className="align-top">
                    <td className="py-1 pl-8 pr-4">
                        <Link
                            href={`/dashboard/libro-mayor?cuenta=${movimiento.id_cuenta}&desde=${desde}&hasta=${hasta}`}
                            title="Ver el libro mayor de esta cuenta"
                            className="underline-offset-4 hover:underline"
                        >
                            <span className="tabular">{movimiento.cuenta?.codigo}</span>{" "}
                            <span className="text-[var(--foreground-muted)]">{movimiento.cuenta?.nombre}</span>
                        </Link>
                    </td>
                    <td className="px-4 py-1 text-[var(--foreground-muted)]">{movimiento.glosa ?? ""}</td>
                    <td className="tabular px-4 py-1 text-[var(--foreground-muted)]">
                        {movimiento.tercero ? formatearRut(movimiento.tercero.rut) : ""}
                    </td>
                    <td className="tabular px-4 py-1 text-right">
                        {tieneMonto(movimiento.debe) ? formatearCLP(movimiento.debe) : ""}
                    </td>
                    <td className="tabular px-4 py-1 text-right">
                        {tieneMonto(movimiento.haber) ? formatearCLP(movimiento.haber) : ""}
                    </td>
                </tr>
            ))}
        </>
    );
}

function ListaBorradores({ borradores }: { readonly borradores: readonly AsientoBorrador[] }) {
    return (
        <Panel sinRelleno className="no-imprimir">
            <div className="px-4 pt-4">
                <PanelCabecera
                    titulo={`Borradores (${borradores.length})`}
                    nota="No forman parte del libro ni tienen número hasta contabilizarse"
                />
            </div>
            <ul className="mt-2 divide-y divide-[var(--border-subtle)]">
                {borradores.map((borrador) => (
                    <li key={borrador.id_borrador} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-[13px]">
                        <span className="min-w-0">
                            <span className="font-medium">{borrador.glosa || "(sin glosa)"}</span>
                            <span className="ml-2 text-[var(--foreground-muted)]">
                                {borrador.fecha_contable ? formatearFechaContable(borrador.fecha_contable) : "sin fecha"}{" "}
                                · {borrador.lineas.length} {borrador.lineas.length === 1 ? "línea" : "líneas"} · editado{" "}
                                {formatearFechaLarga(borrador.updated_at)}
                            </span>
                        </span>
                        <Link
                            href={`${RUTA}/borradores/${borrador.id_borrador}`}
                            className="font-medium text-[var(--accent-text)] underline-offset-4 hover:underline"
                        >
                            Continuar
                        </Link>
                    </li>
                ))}
            </ul>
        </Panel>
    );
}

/**
 * Lo que falta para el primer asiento, en orden: sin plan de cuentas no hay a
 * qué imputar, y sin un mes abierto no hay dónde registrarlo.
 */
function PrimerosPasos({
    hayCuentas,
    periodoAbierto,
    mesEnCurso,
    puede,
}: {
    readonly hayCuentas: boolean;
    readonly periodoAbierto: boolean;
    readonly mesEnCurso: string;
    readonly puede: boolean;
}) {
    const pasos = [
        {
            hecho: hayCuentas,
            titulo: "Plan de cuentas",
            detalle: hayCuentas
                ? "Listo: ya hay cuentas donde imputar."
                : "Configura el plan de cuentas: elige las del plan base NIIF y agrega las tuyas.",
            href: "/dashboard/plan-cuentas",
            accion: "Ir al plan de cuentas",
        },
        {
            hecho: periodoAbierto,
            titulo: `Período de ${mesEnCurso}`,
            detalle: periodoAbierto
                ? "Abierto: admite asientos con fecha de este mes."
                : "Abre el mes para registrar asientos.",
            href: "/dashboard/periodos",
            accion: "Ir a períodos",
        },
        {
            hecho: false,
            titulo: "Primer asiento",
            detalle: "Contabilízalo cuando cuadre, o guárdalo como borrador para completarlo después.",
            href: puede && hayCuentas ? `${RUTA}/nuevo` : null,
            accion: "Nuevo asiento",
        },
    ];

    return (
        <Panel>
            <PanelCabecera titulo="Primeros pasos" nota="Todavía no hay asientos" />
            <ol className="mt-2 divide-y divide-[var(--border-subtle)]">
                {pasos.map((paso, indice) => (
                    <li key={paso.titulo} className="flex flex-wrap items-center gap-3 py-3 text-[13px]">
                        <span
                            className={`grid size-7 shrink-0 place-items-center rounded-full text-[12px] font-semibold ${
                                paso.hecho
                                    ? "bg-[var(--positivo-bg)] text-[var(--positivo)]"
                                    : "border border-[var(--border-strong)] text-[var(--foreground-muted)]"
                            }`}
                        >
                            {paso.hecho ? <Icon name="check" label="Hecho" className="size-4" /> : indice + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="font-medium first-letter:uppercase">{paso.titulo}</p>
                            <p className="text-[13px] text-[var(--foreground-muted)]">{paso.detalle}</p>
                        </div>
                        {!paso.hecho && paso.href ? (
                            <EnlaceAccion href={paso.href} variante={indice === 2 ? "acento" : "neutro"}>
                                {paso.accion}
                            </EnlaceAccion>
                        ) : null}
                    </li>
                ))}
            </ol>
        </Panel>
    );
}
