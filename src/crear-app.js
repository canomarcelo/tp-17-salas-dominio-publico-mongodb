const express = require("express");
const expressLayouts = require("express-ejs-layouts");
const morgan = require("morgan");
const path = require("node:path");
const { crearIdentificadorSolicitud, medirDuracion, } = require("./middleware/solicitudes");
const { crearManejadorErrores } = require("./middleware/errores");
const { crearControladorReservas } = require("./controladores/reservas");
const { crearRouterReservas } = require("./rutas/reservas");
const { crearRouterReservasApi } = require("./rutas/reservas-api");
const { crearRouterAuth, crearRouterAuthApi } = require("./rutas/auth"); // Importamos las rutas de autenticación TP14
const { crearSesion, compartirUsuario } = require("./config/sesion"); // Importamos la función para crear la sesión TP14

const { protegerFormularios } = require("./middleware/csrf"); // TP15
const { crearExigirPropietario } = require("./middleware/autenticacion"); // TP15
const helmet = require("helmet"); // TP15

const { crearServicioClima } = require("./servicios/clima"); // TP16
const { crearControladorClima } = require("./controladores/clima"); // TP16
const { error } = require("node:console");

function crearApp({ servicioReservas, formatoRegistro }) {
  const app = express();
  const clima = crearControladorClima(crearServicioClima()); // TP16
  app.locals.usuario = null; // Inicializamos la variable de usuario en null TP14
  app.locals.csrfToken = ""; // Agregado TP15
  const controladorReservas = crearControladorReservas(servicioReservas); // controlador de reservas
  const exigirPropietario = crearExigirPropietario(servicioReservas); // TP15
  app.set("view engine", "ejs");
  app.set("views", path.join(__dirname, "..", "views"));
  app.set("layout", "layouts/main");
  app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {"upgrade-insecure-requests": process.env.NODE_ENV === "production" ? [] : null,},
    }, strictTransportSecurity: process.env.NODE_ENV === "production", }), ); // Agregado TP15
  app.use(morgan(formatoRegistro));
  app.use(crearIdentificadorSolicitud());
  app.use(medirDuracion);
  app.use(expressLayouts);
  app.use(express.static(path.join(__dirname, "..", "public")));
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());
  app.use(crearSesion()); // Se monta crearsesion  TP14
  app.use(compartirUsuario); // TP14
  app.use(protegerFormularios); // TP15: Middleware que protege los formularios contra ataques CSRF.

  app.use("/auth", crearRouterAuth()); // se monta las rutas para la web
  app.use("/api/auth", crearRouterAuthApi()); // se monta las rutas para la api

  app.get("/", (req, res) => {
    res.render("inicio", { titulo: "Sistema de reservas" });
  });

  app.use("/reservas", crearRouterReservas(controladorReservas));
  app.use("/api/reservas", crearRouterReservasApi(controladorReservas,exigirPropietario)); // TP15 Modificado

  app.get("/estado", async (req, res) => {
  const reservas = await servicioReservas.listar();
  res.json({
    servicio: "activo",
    cantidad: reservas.length,
    solicitudId: res.locals.solicitudId,
  });
});

app.get("/clima", clima.mostrar); // TP16
app.get("/api/clima",clima.responderApi); //TP16


app.use((req, res) => {
    if (req.path.startsWith("/api/")) {
      return res.status(404).json({ error: "Ruta no encontrada." });
    }
    res.status(404).render("no-encontrado", {
      titulo: "Página no encontrada",
      mensaje: "La dirección solicitada no existe.",
    });
  });

  app.use(
    crearManejadorErrores({
      vistaFormulario: "reservas/nueva",
      tituloFormulario: "Nueva reserva",
    }),
  );
  return app;
}
module.exports = { crearApp };


/**
 * 
 * 
 * app.get("/clima", async(req,res) => { // TP16
  const resultado = await clima.consultarClima();
  res.status(resultado.estado).render("clima",{
    titulo: "Clima de la ciudad",
    clima: resultado.datos,
    error: resultado.error,
  });
});

app.get("/api/clima", async(req,res) => { // TP16
  const resultado = await clima.consultarClima();
  if(resultado.error){
    return res.status(resultado.estado).json({error: resultado.error});
  }
  res.status(resultado.estado).json(resultado.datos);
}); 
 */