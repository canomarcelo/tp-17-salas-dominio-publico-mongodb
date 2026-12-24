//const { crearServicioReservas } = require("./servicios/reservas");
const { leerConfiguracion } = require("./config/entorno");

const {
  conectarBaseDatos,
  desconectarBaseDatos,
} = require("./config/base-datos");
const { CrearServicioReservasMongo } = require("./servicios/reservas-mongo");
const { Usuario } = require("./modelos/usuario"); // Importamos el modelo de usuario para asegurarnos de que se registre en Mongoose TP14
const { crearApp } = require("./crear-app");

async function main() {
  const { puerto, formatoRegistro } = leerConfiguracion();
  await conectarBaseDatos();
  await Usuario.init(); // Aseguramos que el modelo de usuario se registre en Mongoose antes de iniciar la aplicación
  const servicioReservas = CrearServicioReservasMongo(); // servicio de reservas
  const app = crearApp({ servicioReservas, formatoRegistro });

  const servidor = app.listen(puerto, () => {
    console.log(`Aplicación disponible en http://localhost:${puerto}`);
  });

  let cerrando = false;
  function cerrar() {
    if (cerrando) return;
    cerrando = true;
    servidor.close(async () => {
      try {
        await desconectarBaseDatos();
      } catch (error) {
        console.error("Error al cerrar:", error.name);
        process.exitCode = 1;
      }
    });
  }
  process.once("SIGINT", cerrar);
  process.once("SIGTERM", cerrar);
  servidor.on("error", (error) => {
    console.error("No se pudo escuchar el puerto:", error.code);
    process.exitCode = 1;
    desconectarBaseDatos().catch((fallo) => {
      console.error("Error al cerrar:", fallo.name);
    });
  });
}

main().catch(async (error) => {
  console.error("No se pudo iniciar la aplicación:", error.name);
  console.error("Revisar entorno, DNS, red, acceso de Atlas y puerto.");
  process.exitCode = 1;
  try {
    await desconectarBaseDatos();
  } catch (fallo) {
    console.error("Error al cerrar:", fallo.name);
  }
});
