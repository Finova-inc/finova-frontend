import Image from "next/image";

/**
 * «Cómo funciona»: tres pasos en zigzag, cada uno con una captura real del panel
 * (empresa de desarrollo, datos ficticios). `id="pasos"` es el destino de
 * «Ver cómo funciona».
 */

const PASOS = [
    {
        titulo: "Importa los archivos del SII",
        texto: "Sube tu libro de compras o de ventas en CSV o Excel y revísalo antes de importar",
        imagen: "/landing/importar.webp",
        ancho: 1992,
        alto: 373,
        alt: "Formulario para importar archivos del SII en Finova",
    },
    {
        titulo: "Revisa y contabiliza",
        texto: "Cada documento puede convertirse en un borrador que abres y corriges. Nada entra al libro hasta que tú contabilizas.",
        imagen: "/landing/contabilizar.webp",
        ancho: 1992,
        alto: 860,
        alt: "Ventas del mes ya contabilizadas, con su número de asiento",
    },
    {
        titulo: "Prepara el F29",
        texto: "La propuesta se cruza con tu contabilidad y te avisa si algo no coincide. La revisas y la presentas tú en sii.cl.",
        imagen: "/landing/f29.webp",
        ancho: 1061,
        alto: 192,
        alt: "IVA a pagar y total a pagar en la propuesta del F29",
    },
] as const;

export function ComoFunciona() {
    return (
        <>
            <div className="intro" id="pasos">
                <h2>Cómo funciona</h2>
                <p>Del archivo del SII al F29, en tres pasos</p>
            </div>
            <ol className="camino">
                {PASOS.map((paso, k) => (
                    <li key={paso.titulo}>
                        <div>
                            <span className="numero" aria-hidden="true">
                                {k + 1}
                            </span>
                            <h3>{paso.titulo}</h3>
                            <p>{paso.texto}</p>
                        </div>
                        <figure className="pantalla">
                            <Image src={paso.imagen} alt={paso.alt} width={paso.ancho} height={paso.alto} sizes="(max-width: 860px) 600px, 760px" />
                        </figure>
                    </li>
                ))}
            </ol>
        </>
    );
}
