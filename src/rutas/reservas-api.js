const express = require("express");
const { validarReserva } = require("../middleware/reservas");
const { validarReemplazoReserva, validarCambioParcial,
} = require("../middleware/cambios-reservas"); // nuevo middleware TP9

const { exigirSesion } = require("../middleware/autenticacion");

function crearRouterReservasApi(controlador,exigirPropietario) {
  const router = express.Router();
  router.get("/:id/autor", exigirSesion, controlador.autorApi); // TP15
  router.get("/", controlador.listarReservaApi);
  router.get("/consulta", controlador.consultarApi);
  router.get("/:id", controlador.obtenerReservaApi);
  router.post("/",exigirSesion, validarReserva, controlador.crearReservaApi);

  router.delete("/:id", exigirSesion, controlador.eliminarApi); // nuevo endpoint TP9

  router.put("/:id", exigirSesion,exigirPropietario, validarReserva, validarReemplazoReserva, controlador.reemplazarApi); // nuevo endpoint TP9

  router.patch("/:id", exigirSesion,exigirPropietario, validarCambioParcial, controlador.actualizarApi); // nuevo endpoint TP9

  return router;
}
module.exports = { crearRouterReservasApi };
