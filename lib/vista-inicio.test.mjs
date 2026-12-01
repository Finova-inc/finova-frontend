// Panel de control: que vista se muestra segun la direccion.
import assert from "node:assert/strict";
import { test } from "node:test";
import { urlDeVista, vistaDelInicio } from "./vista-inicio.ts";

test("vistaDelInicio: Dashboard por defecto; Pendientes si se pide", () => {
    assert.equal(vistaDelInicio(undefined, undefined), "dashboard");
    assert.equal(vistaDelInicio("pendientes", undefined), "pendientes");
    assert.equal(vistaDelInicio("otra", undefined), "dashboard");
    assert.equal(vistaDelInicio(["pendientes"], undefined), "dashboard");
});

test("los enlaces anteriores con ?periodo= siguen llevando a Por contabilizar", () => {
    assert.equal(vistaDelInicio(undefined, "2026-10"), "pendientes");
    assert.equal(vistaDelInicio("dashboard", "2026-10"), "dashboard");
});

test("urlDeVista: conserva el mes elegido al cambiar de pestaña", () => {
    assert.equal(urlDeVista("dashboard"), "/dashboard");
    assert.equal(urlDeVista("dashboard", "2026-10"), "/dashboard?vista=dashboard&periodo=2026-10");
    assert.equal(urlDeVista("pendientes"), "/dashboard?vista=pendientes");
    assert.equal(urlDeVista("pendientes", "2026-10"), "/dashboard?vista=pendientes&periodo=2026-10");
});
