function exigirSesion(req, res, next) {
    
    if (req.session.usuario) 
        return next();
    
    if (req.originalUrl.startsWith("/api/")) {
        return res.status(401).json({ error: "Iniciá sesión para modificar datos." });
    }
    return res.redirect(303, "/auth/login");
}

function crearExigirPropietario(servicioReservas) { //TP15
  return async function exigirPropietario(req, res, next) {
    await servicioReservas.comprobarPropiedad(
      req.params.id,
      req.session.usuario.id,
    );
    return next();
  };
}

module.exports = { exigirSesion, crearExigirPropietario };
