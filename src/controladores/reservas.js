const { URLSearchParams } = require("node:url");
const { leerCriterios } = require("../servicios/criterios-reservas");

function crearControladorReservas(servicioReservas) {
  // TP13 - Modificado
async function listar(req, res) {
    const criterios = leerCriterios(req.query);
    const resultado = await servicioReservas.buscar(criterios);

    function enlacePagina(pagina) {
      const parametro = new URLSearchParams({
        q: criterios.q,
        sala: criterios.sala,
        orden: criterios.orden,
        limite: String(criterios.limite),
        pagina: String(pagina),
      });

      return `/reservas?${parametro.toString()}`;
    }

    res.render("reservas/lista", {
      titulo: "Reservas",
      reservas: resultado.datos,
      criterios,
      resultado,
      enlacePagina,
    });
  } // final de listar

  // Nueva funcion TP13
async function consultarApi(req, res) {
    const criterios = leerCriterios(req.query);
    const resultado = await servicioReservas.buscar(criterios);
    res.json(resultado);
  } // fin funcion consultarApi

async function mostrarFormulario(req, res) {
    res.render("reservas/nueva", {
      titulo: "Nueva reserva",
      error: null,
      valores: {},
    });
  } // final de mostrarFormulario

async function mostrarDetalle(req, res) {
    // const id = Number(req.params.id);
    const reserva = await servicioReservas.obtenerReservaPorId(req.params.id);
    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "No existe una reserva con ese identificador.",
      });
    }
    res.render("reservas/detalle", { titulo: reserva.estudiante, reserva });
  } // final de mostrarDetalle

  /* NUEVOS METODOS TP 11 */

async function mostrarEdicion(req, res) {
    
  await servicioReservas.comprobarPropiedad(req.params.id, req.session.usuario.id); // TP15

  const reserva = await servicioReservas.obtenerReservaPorId(req.params.id);
    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "No existe la reserva que querés editar.",
      });
    }
    res.render("reservas/editar", {
      titulo: "Editar reserva",
      error: null,
      id: reserva.id,
      valores: reserva,
    });
  }

async function mostrarAutor(req, res) {// TP15
  const autor = await servicioReservas.obtenerAutor(req.params.id,req.session.usuario.id,);
  res.render("reservas/autor", { titulo: "Cuenta creadora", autor });
}

async function guardarEdicion(req, res) {
    
   await servicioReservas.comprobarPropiedad(req.params.id, req.session.usuario.id); // TP15
  const reserva = await servicioReservas.obtenerReservaPorId(req.params.id);

    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "La reserva ya no existe. No se guardaron cambios.",
      });
    }

    const datos = req.body ?? {};

    const valores = {
      estudiante: typeof datos.estudiante === "string" ? datos.estudiante : "",
      email: typeof datos.email === "string" ? datos.email : "",
      sala: typeof datos.sala === "string" ? datos.sala : "",
      fecha: typeof datos.fecha === "string" ? datos.fecha : "",
      turno: typeof datos.turno === "string" ? datos.turno : "",
      personas: typeof datos.personas === "string" ? datos.personas : "",
      estado: typeof datos.estado === "string" ? datos.estado : "",
    };

    const permitidos = [
      "estudiante",
      "email",
      "sala",
      "fecha",
      "turno",
      "personas",
      "estado",
    ];

    let hayCamposExtra = false;
    for (const campo of Object.keys(datos)) {
      if (!permitidos.includes(campo)) hayCamposExtra = true;
    }

    const personas =
      valores.personas.trim() === "" ? NaN : Number(valores.personas);

    if (
      hayCamposExtra ||
      !valores.estudiante.trim() ||
      !valores.email.trim() ||
      !valores.email.includes("@") ||
      !["Sala Norte", "Sala Sur", "Sala Multimedia"].includes(valores.sala) ||
      !valores.fecha.trim() ||
      !["Mañana", "Tarde", "Noche"].includes(valores.turno) ||
      !Number.isInteger(personas) ||
      personas < 1 ||
      personas > 6 ||
      !["pendiente", "confirmada"].includes(valores.estado)
    ) {
      return res.status(400).render("reservas/editar", {
        titulo: "Editar reserva",
        error: "Completá los campos con valores permitidos.",
        id: reserva.id,
        valores,
      });
    }
    res.locals.formularioEdicion = { id: reserva.id, valores };
    const reemplazo = {
      estudiante: valores.estudiante.trim(),
      email: valores.email.trim(),
      sala: valores.sala.trim(),
      fecha: valores.fecha.trim(),
      turno: valores.turno.trim(),
      personas,
      estado: valores.estado.trim(),
    };

    const actualizado = await servicioReservas.reemplazar(
      reserva.id,
      reemplazo,
    );

    if (!actualizado) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "La reserva ya no existe. No se guardaron cambios.",
      });
    }

    res.redirect(303, `/reservas/${actualizado.id}`);
  }

  // fin de la funcione nuevas TP11

async function crear(req, res) {
    await servicioReservas.crear(req.reservaValidada,req.session.usuario.id);  // TP15
    res.redirect("/reservas");
  } // fin crear

async function eliminar(req, res) {
    // nuevo TP9 - elimina desde la pagina html
    const eliminado = await servicioReservas.eliminar(req.params.id);
    if (!eliminado) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "No existe una reserva con ese identificador.",
      });
    }
    res.redirect("/reservas");
  } // Fin Metodo eliminar

  /** Metodos nuevos TP12 */
async function mostrarCambioParcial(req, res) {
    
  await servicioReservas.comprobarPropiedad(req.params.id, req.session.usuario.id); // TP15
  const reserva = await servicioReservas.obtenerReservaPorId(req.params.id);

    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Recurso no encontrado",
        mensaje: "No existe el registro solicitado. No se guardaron cambios.",
      });
    }
    res.render("reservas/estado", {
      titulo: "Cambiar estado de la reserva",
      error: null,
      id: reserva.id,
      valores: { estado: String(reserva.estado) },
    });
  } // fin metodo mostrarCambioParcial

async function guardarCambioParcial(req, res) {
   
    await servicioReservas.comprobarPropiedad(req.params.id, req.session.usuario.id); // TP15
    

    const reserva = await servicioReservas.obtenerReservaPorId(req.params.id);

    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Recurso no encontrado",
        mensaje: "No existe el registro solicitado. No se guardaron cambios.",
      });
    }

    const datos = req.body ?? {};
    const ValorEstado = {estado: typeof datos.estado === "string" ? datos.estado : "", };
    const estadoValido = ValorEstado.estado === "pendiente" || ValorEstado.estado === "confirmada";

    if (Object.keys(datos).length !== 1 || !estadoValido) {
      return res.status(400).render("reservas/estado", {
        titulo: "Cambiar estado",
        error: "Enviá únicamente estado con una de las opciones indicadas.",
        id: reserva.id,
        ValorEstado,
      });
    }

    res.locals.formularioParcial = { id: reserva.id, ValorEstado };

    const cambios = { estado: ValorEstado.estado.trim() };
    const actualizado = await servicioReservas.actualizar(reserva.id, cambios, req.session.usuario.id); // TP15

    if (!actualizado) {
      return res.status(404).render("no-encontrado", {
        titulo: "Recurso no encontrado",
        mensaje: "No existe el registro solicitado. No se guardaron cambios.",
      });
    }
    res.redirect(303, `/reservas/${actualizado.id}`);
  } // fin metodo guardarCambioParcial

async function mostrarEliminacion(req, res) {
    
  await servicioReservas.comprobarPropiedad(req.params.id, req.session.usuario.id);// TP15
  const reserva = await servicioReservas.obtenerReservaPorId(req.params.id);

    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Recurso no encontrado",
        mensaje: "No existe el registro solicitado. No se guardaron cambios.",
      });
    }
    res.render("reservas/eliminar", {
      titulo: "Confirmar eliminación",
      error: null,
      reserva,
    });
  }

async function eliminarWeb(req, res) {
    
  await servicioReservas.comprobarPropiedad(req.params.id, req.session.usuario.id);// TP15
  const reserva = await servicioReservas.obtenerReservaPorId(req.params.id);
    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Recurso no encontrado",
        mensaje: "No existe el registro solicitado. No se guardaron cambios.",
      });
    }
    const datos = req.body ?? {};
    if (Object.keys(datos).length !== 1 || datos.confirmar !== "si") {
      return res.status(400).render("reservas/eliminar", {
        titulo: "Confirmar eliminación",
        error: "La eliminación requiere confirmar desde este formulario.",
        reserva,
      });
    }
    const eliminado = await servicioReservas.eliminar(reserva.id,req.session.usuario.id); // TP15
    if (!eliminado) {
      return res.status(404).render("no-encontrado", {
        titulo: "Recurso no encontrado",
        mensaje: "No existe el registro solicitado. No se guardaron cambios.",
      });
    }
    res.redirect(303, "/reservas");
  }

  /** Fin metodos nuevos TP12 */

async function listarReservaApi(req, res) {
    // Modificacion TP10

    const filtrosPermitidos = [
      "estudiante",
      "sala",
      "orden",
      "pagina",
      "limite",
    ];

    for (const campo of Object.keys(req.query)) {
      if (!filtrosPermitidos.includes(campo)) {
        return res.status(400).json({ error: "Párametro no permitido" });
      }
    }

    const sala = req.query.sala;
    if (sala !== undefined) {
      if (typeof sala !== "string" || sala.trim() === "") {
        return res
          .status(400)
          .json({ error: "El parámetro de sala debe tener contenido" });
      }
    }

    let ordenar = "estudiante";
    if (req.query.orden !== undefined) {
      ordenar = req.query.orden;
      if (
        ordenar !== "estudiante" &&
        ordenar !== "personas-asc" &&
        ordenar !== "personas-desc"
      ) {
        return res.status(400).json({ error: "Orden no permitido" });
      }
    }

    let pagina = 1;
    if (req.query.pagina !== undefined) {
      if (typeof req.query.pagina !== "string") {
        return res
          .status(400)
          .json({ error: "Envia un solo valor de pagina." });
      }

      pagina = Number(req.query.pagina);
      if (!Number.isInteger(pagina) || pagina < 1 || pagina > 1000) {
        res.status(400).json({ error: "Página fuera del rango permitido" });
      }
    }
    let limite = 2;
    if (req.query.limite !== undefined) {
      if (typeof req.query.limite !== "string") {
        return res
          .status(400)
          .json({ error: "Envia un solo valor de Limite." });
      }

      limite = Number(req.query.limite);
      if (!Number.isInteger(limite) || limite < 1 || limite > 20) {
        res.status(400).json({ error: "Limite fuera del rengo permitido" });
      }
    }
    const reserva = await servicioReservas.consultar(
      sala,
      ordenar,
      pagina,
      limite,
    );
    res.json(reserva);
  } // Fin Metodo listarReservaApi

async function obtenerReservaApi(req, res) {
    const reserva = await servicioReservas.obtenerReservaPorId(req.params.id);
    if (!reserva) {
      return res.status(404).json({ error: "Reserva no encontrado." });
    }
    res.json(reserva);
  } // Fin Metodo obtenerReservaApi

async function autorApi(req, res) { // TP15

  const autor = await servicioReservas.obtenerAutor(req.params.id,req.session.usuario.id,);
  res.json({ autor });
}


async function crearReservaApi(req, res) {
    const reserva = await servicioReservas.crear(req.reservaValidada, req.session.usuario.id); // TP15
    res.location(`/api/reservas/${reserva.id}`).status(201).json(reserva);
  } // Fin Metodo crearReservaApi

async function eliminarApi(req, res) {
    // nuevo TP9

    const eliminado = await servicioReservas.eliminar(req.params.id,req.session.usuario.id); // TP15
    if (!eliminado) {
      return res.status(404).json({ error: "Recurso no encontrado." });
    }
    res.status(204).end();
  }

async function reemplazarApi(req, res) {
    // nuevo TP9
    const reserva = await servicioReservas.reemplazar(
      req.params.id,
      req.cambiosValidos,
      req.session.usuario.id // TP15
    );
    if (!reserva) {
      return res.status(404).json({ error: "Recurso no encontrado." });
    }
    res.json(reserva);
  }

async function actualizarApi(req, res) {
    const reserva = await servicioReservas.actualizar(
      req.params.id,
      req.cambiosValidos,
      req.session.usuario.id // TP15
    );
    if (!reserva) {
      return res.status(404).json({ error: "Recurso no encontrado." });
    }
    res.json(reserva);
  }


  return {
    listar,
    mostrarAutor, // TP15
    consultarApi, // TP13
    mostrarFormulario,
    mostrarDetalle,
    mostrarEdicion,
    guardarEdicion,
    crear,
    eliminar,
    mostrarCambioParcial, // TP12
    guardarCambioParcial, // TP12
    mostrarEliminacion, // TP12
    eliminarWeb, // TP12
    crearReservaApi,
    autorApi, // TP15
    listarReservaApi,
    obtenerReservaApi,
    eliminarApi,
    reemplazarApi,
    actualizarApi,
  };
}

module.exports = { crearControladorReservas };
