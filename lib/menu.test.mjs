// Menu lateral: que enlace y que grupo corresponden a la ruta, y la cookie de grupos abiertos.
import assert from "node:assert/strict";
import { test } from "node:test";
import { escribirGrupos, esRutaActiva, grupoDeRuta, leerGrupos } from "./menu.ts";

const GRUPOS = [
    { id: "principal", enlaces: [{ href: "/dashboard" }, { href: "/dashboard/documentos" }] },
    { id: "libros", enlaces: [{ href: "/dashboard/core-contable" }, { href: "/dashboard/libro-mayor" }] },
];

test("esRutaActiva: el panel solo exacto, el resto con sus subrutas", () => {
    assert.equal(esRutaActiva("/dashboard", "/dashboard"), true);
    assert.equal(esRutaActiva("/dashboard/documentos", "/dashboard"), false);
    assert.equal(esRutaActiva("/dashboard/core-contable/nuevo", "/dashboard/core-contable"), true);
    assert.equal(esRutaActiva("/dashboard/core-contable-otro", "/dashboard/core-contable"), false);
});

test("grupoDeRuta: el grupo que contiene la pantalla abierta, o null", () => {
    assert.equal(grupoDeRuta("/dashboard/libro-mayor", GRUPOS), "libros");
    assert.equal(grupoDeRuta("/dashboard", GRUPOS), "principal");
    assert.equal(grupoDeRuta("/dashboard/interno/ia", GRUPOS), null);
});

test("la cookie de grupos: ida y vuelta, y descarta lo que no es un grupo", () => {
    assert.deepEqual(leerGrupos(escribirGrupos(["libros", "empresa"])), ["libros", "empresa"]);
    assert.deepEqual(leerGrupos(undefined), []);
    assert.deepEqual(leerGrupos(""), []);
    assert.deepEqual(leerGrupos("libros.<script>.UPPER..empresa"), ["libros", "empresa"]);
    assert.equal(escribirGrupos([]), null);
});
