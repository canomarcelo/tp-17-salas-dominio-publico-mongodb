const test = require("node:test");
const assert = require("node:assert/strict");
const { crearServicioClima } = require("../src/servicios/clima");

test("Seleciona los campos y conserva el cero", async () => {
  const servicio = crearServicioClima({
    modo: "externo",
    solicitar: async () =>
      globalThis.Response.json({
        campoExtra: "no se usa",
        current: {
          time: "2026-12-07T12:00",
          temperature_2m: 0,
          wind_speed_10m: 12.1,
        },
      }),
  });

  const resultado = await servicio.consultarClima();
  assert.equal(resultado.estado, 200);
  assert.deepEqual(resultado.datos, {
    localidad: "Santa Maria",
    momentoUtc: "2026-12-07T12:00",
    temperaturaC: 0,
    vientoKmh: 12.1,
    fuente: "Open-Meteo",
  });
});
