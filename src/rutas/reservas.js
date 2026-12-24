const express = require("express");
const { exigirSesion } = require("../middleware/autenticacion");

const {
  prepararAreaReservas,
  validarReserva,
} = require("../middleware/reservas");

function crearRouterReservas(controladorReservas) {
  const router = express.Router();
  router.get("/:id/autor", exigirSesion, controladorReservas.mostrarAutor); // TP15
  router.use(prepararAreaReservas);
  router.get("/", controladorReservas.listar);
  router.get("/nueva", exigirSesion, controladorReservas.mostrarFormulario);
  router.get("/:id", controladorReservas.mostrarDetalle);
  router.post("/", exigirSesion, validarReserva, controladorReservas.crear);

  router.get("/:id/editar", exigirSesion, controladorReservas.mostrarEdicion); // nueva ruta TP 11
  router.post("/:id/editar", exigirSesion, controladorReservas.guardarEdicion); // nueva ruta TP 11

  /* NUEVAS RUTAS TP 12 */
  router.get("/:id/estado",exigirSesion, controladorReservas.mostrarCambioParcial);
  router.post("/:id/estado",exigirSesion, controladorReservas.guardarCambioParcial);
  router.get("/:id/eliminar", exigirSesion, controladorReservas.mostrarEliminacion);
  router.post("/:id/eliminar", exigirSesion, controladorReservas.eliminarWeb);
  return router;
}
module.exports = { crearRouterReservas };
