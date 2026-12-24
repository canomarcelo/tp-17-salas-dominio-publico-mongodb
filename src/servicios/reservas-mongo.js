const mongoose = require("mongoose");
const { Reserva } = require("../modelos/reserva");

function representarReserva(documento) {
  const reserva = {
    id: documento._id.toString(),
    propietario: documento.propietario?.toString() ?? null, // T15
    estudiante: documento.estudiante,    
    sala: documento.sala,
    fecha: documento.fecha,
    turno: documento.turno,
    personas: documento.personas,
    estado: documento.estado,
  };

  return reserva;
}

function representarReservaPropia(documento) {
  return {
    ...representarReservaPublica(documento),
    email: documento.email,
  };
}

// TP 13
function escaparTexto(texto) {
  const especiales = "\\^$.*+?()[]{}|";
  let literal = "";
  for (const caracter of texto) {
    if (especiales.includes(caracter)) literal += "\\";
    literal += caracter;
  }
  return literal;
} // fin de escaparTexto

function comprobarId(id) {
  // nuevo TP9
  if (!mongoose.isObjectIdOrHexString(id)) {
    const error = new Error("Identificador inválido");
    error.codigo = "ID_INVALIDO";
    throw error;
  }
}

function CrearServicioReservasMongo() {

async function obtenerAutor(id, usuarioId) { // TP15
    
    await comprobarPropiedad(id, usuarioId);
    const documento = await Reserva.findOne({
        _id: id,
        propietario: usuarioId,
    }).populate("propietario", "email").lean();
    
    if (!documento?.propietario) return null;
    return {
        id: documento.propietario._id.toString(),
        email: documento.propietario.email,};
}


async function listar(sala) {
    const filtro = {};
    if (sala !== undefined) {
      if (typeof sala !== "string" || !sala.trim()) {
        const error = new Error("Sala inválida");
        error.codigo = "FILTRO_INVALIDO";
        throw error;
      }

      filtro.sala = sala.trim();
    }

    const documentos = await Reserva.find(filtro).lean();
    return documentos.map(representarReserva);
  } // Fin de listar

async function obtenerReservaPorId(id) {
    if (!mongoose.isObjectIdOrHexString(id)) {
      const error = new Error("Identificador inválido");
      error.codigo = "ID_INVALIDO";
      throw error;
    }
    const documento = await Reserva.findById(id).lean();
    return documento ? representarReserva(documento) : null;
  } // fin de obtenerReservaPorId

async function crear(datos, usuarioId) { // TP15
    
    const newDocumento = await Reserva.create({
      propietario: usuarioId,    // TP15
      estudiante: datos.estudiante,
      email: datos.email,
      sala: datos.sala,
      fecha: datos.fecha,
      turno: datos.turno,
      personas: datos.personas,
    });
    return representarReserva(newDocumento);
  } // fin de crear

async function reemplazar(id, datos, usuarioId) { // TP15
   
    await comprobarPropiedad(id, usuarioId); // TP15    

    const reemplazo = {
      propietario: usuarioId, // TP15
      estudiante: datos.estudiante,
      email: datos.email,
      sala: datos.sala,
      fecha: datos.fecha,
      turno: datos.turno,
      personas: datos.personas,
      estado: datos.estado,
    };

    const documento = await Reserva.findOneAndReplace({ _id: id,  propietario: usuarioId  }, // TP15
      reemplazo, {
      runValidators: true,
      returnDocument: "after",
      upsert: false,
    });

    return documento ? representarReserva(documento) : null;
  } // fin de reemplazar

async function actualizar(id, datos,usuarioId) { // TP15

    await comprobarPropiedad(id, usuarioId); // TP15
    
    const cambios = {};

    for (const campo of ["personas", "estado"]) {
      if (Object.hasOwn(datos, campo)) cambios[campo] = datos[campo];
    }

    if (Object.keys(cambios).length === 0) {
      const error = new Error("Actualización vacía");
      error.codigo = "ENTRADA_INVALIDA";
      throw error;
    }

    const documento = await Reserva.findOneAndUpdate(
      { _id: id, propietario: usuarioId }, // TP15
      { $set: cambios },
      { runValidators: true, returnDocument: "after", upsert: false },
    );
    return documento ? representarReserva(documento) : null;
  } // fin de actualizar

async function eliminar(id, usuarioId) { // TP15
    await comprobarPropiedad(id, usuarioId); // TP15
    const resultado = await Reserva.deleteOne({ _id: id,propietario: usuarioId, }); // TP15
    return resultado.deletedCount === 1;
  }

  // TP 13
async function buscar(criterios) {
    const filtro = {};
    if (criterios.q !== "") {
      filtro.estudiante = { $regex: escaparTexto(criterios.q), $options: "i" };
    }
    if (criterios.sala !== "") {
      filtro.sala = criterios.sala;
    }

    let ordenMongo = { estudiante: 1, _id: 1 };
    if (criterios.orden === "personas-asc") {
      ordenMongo = { personas: 1, _id: 1 };
    }
    if (criterios.orden === "personas-desc") {
      ordenMongo = { personas: -1, _id: 1 };
    }

    const total = await Reserva.countDocuments(filtro);
    const salto = (criterios.pagina - 1) * criterios.limite;
    const documentos = await Reserva.find(filtro)
      .sort(ordenMongo)
      .skip(salto)
      .limit(criterios.limite)
      .lean();

    return {
      datos: documentos.map(representarReserva),
      pagina: criterios.pagina,
      limite: criterios.limite,
      total,
      paginas: Math.ceil(total / criterios.limite),
    };
  } // fin de buscar

  async function consultar(sala, orden = "estudiante", pagina = 1, limite = 2) {
    // nueva funcion TP10

    const filtro = {};
    if (sala !== undefined) {
      filtro.sala = sala.trim();
    }

    let ordenar = { estudiante: 1, _id: 1 };
    if (orden === "personas-asc") {
      ordenar = { personas: 1, _id: 1 };
    }
    if (orden === "personas-desc") {
      ordenar = { personas: -1, _id: 1 };
    }

    const salto = (pagina - 1) * limite;
    const total = await Reserva.countDocuments(filtro);
    const documentos = await Reserva.find(filtro)
      .select("propietario estudiante email sala fecha turno personas estado")
      .sort(ordenar)
      .skip(salto)
      .limit(limite)
      .lean();
    return {
      datos: documentos.map(representarReserva),
      pagina,
      limite,
      total,
      paginas: Math.ceil(total / limite),
    };
  } // finde consultar

async function comprobarPropiedad(id, usuarioId) { // Agregada TP15

    comprobarId(id);

    if (!mongoose.isObjectIdOrHexString(usuarioId)) {
        const error = new Error("Iniciá sesión para continuar.");
        error.estadoPermiso = 401;
        throw error;
    }
    
    const documento = await Reserva.findById(id).lean();
    if (!documento) {
        const error = new Error("El registro no existe.");
        error.estadoPermiso = 404;
        throw error;
    }
    
    if (documento.propietario?.toString() !== usuarioId) {
        const error = new Error("Solo la cuenta creadora puede realizar esta acción.",);
        error.estadoPermiso = 403;
        throw error;
    }
    
    return documento;
}



  return {
    listar,
    obtenerAutor, // TP15
    obtenerReservaPorId,
    crear,
    eliminar,
    reemplazar,
    actualizar,
    consultar,
    buscar, // TP 13
    comprobarPropiedad, // TP15
  };
}

module.exports = { CrearServicioReservasMongo };
