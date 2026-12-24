# Reservas de salas del dominio público

Aplicación Express para gestionar reservas de salas, autenticación de usuarios y consulta del clima.

## Requisitos

- Node.js 20 o superior
- npm
- MongoDB local o MongoDB Atlas

## Configuración

Cree un archivo `.env` a partir del ejemplo:

```powershell
Copy-Item .env.example .env
```

Configure en `.env` al menos:

```dotenv
PORT=<PUERTO_LOCAL>
NODE_ENV=development
CLIMA_MODO=<local_o_externo>
MONGODB_URI="<URI_COMPLETA_DE_MONGODB>"
SESSION_SECRET="<CLAVE_SECRETA_DE_LA_SESION_DE_AL_MENOS_32_CARACTERES>"
```

- `PORT`: puerto HTTP local.
- `NODE_ENV`: use `development` para pruebas locales.
- `CLIMA_MODO`: `local` usa el JSON incluido; `externo` consulta Open-Meteo.
- `MONGODB_URI`: cadena completa de conexión a MongoDB.
- `SESSION_SECRET`: secreto privado de al menos 32 caracteres.

No guarde contraseñas, tokens, cookies, usuarios reales ni cadenas de conexión reales en este README ni en el repositorio.

## Arranque local

```powershell
npm install
npm run comprobardb
npm start
```

La entrada local es `src/index.js`, que utiliza la fábrica existente `src/crear-app.js`.

## Scripts disponibles

| Comando | Acción |
| :--- | :--- |
| `npm start` | Inicia el servidor local. |
| `npm run comprobardb` | Comprueba y cierra la conexión con MongoDB. |
| `npm run validar` | Valida una reserva de ejemplo sin guardarla. |
| `npm run crear` | Crea una reserva de ejemplo en MongoDB. |
| `npm run listar` | Lista las reservas guardadas. |
| `npm test` | Ejecuta las pruebas con Node.js. |
| `npm run format:check` | Comprueba el formato de `src` y `scripts`. |
| `npm run lint` | Ejecuta ESLint sobre `src` y `scripts`. |
| `npm run check` | Ejecuta formato y lint. |

## Comprobaciones locales

Comprobaciones realizadas el 24/12/2026:

| Comprobación | Resultado |
| :--- | :--- |
| `npm start` | Pasó. `src/index.js` inició la aplicación en el puerto configurado. |
| `npm run comprobardb` | Pasó. MongoDB respondió y la conexión se cerró correctamente. |
| `npm test` | Pasó. 1 prueba ejecutada, 1 aprobada y 0 fallidas. |
| `npm run check` | No pasó: Prettier encontró diferencias de formato en 16 archivos y el lint no se ejecutó después de ese error. |

Resultado de `npm test`:

```text
tests 1
pass 1
fail 0
```
## Despliegue publicado

- URL pública:
  https://tp-17-salas-dominio-publico-mongodb.vercel.app/
- Commit desplegado:
  `f6a1ec5935149933a36ec70bfa91c4ca7bc6b7b9`
- Commit abreviado:
  `f6a1ec5`
- Fecha y hora del commit:
  24/12/2026 20:30:36 -03:00
- Fecha y hora del despliegue en Vercel:
  `GMT-3 December 24, 2026 08:30:42 PM`
- Estado:
  `Ready / Production`

### Configuración no sensible de producción

| Configuración | Valor |
| :--- | :--- |
| Plataforma | Vercel |
| Entorno de Node.js | `production` |
| Fuente de clima | `local` |
| Archivo de datos climático | `src/servicios/clima-ejemplo.json` |
| Base de datos | MongoDB Atlas |
| Nombre de la cookie de sesión | `reservas.sid` |
| Cookie `HttpOnly` | Activada |
| Cookie `Secure` | Activada en producción |
| Cookie `SameSite` | `lax` |
| Duración de la sesión | 60 minutos |

No se publica el valor de `MONGODB_URI`, `SESSION_SECRET`, ni los nombres de usuario,
contraseñas, tokens, cookies ni cadenas de conexión utilizadas en producción.


## Resultados de reservas

### Página web `/reservas`

- Estado HTTP: `200 OK`.
- Resultado reconocido: reservas de **Sala Sur**, turno **Tarde**, 3 personas y estado **pendiente**.
- Se agregó el estado a cada tarjeta de la vista de reservas.
- Cantidad indicada por la aplicación: 5 coincidencias.

### API `GET /api/reservas/consulta?limite=2&pagina=1`

- Estado HTTP: `200 OK`.
- Resultado coincidente con `/reservas`: reserva de **Sala Sur**, turno **Tarde**, 3 personas y estado **pendiente**.
- Respuesta: `pagina=1`, `limite=2`, `total=5`, `paginas=3`.

No se incluyen identificadores internos, propietarios, correos, cuentas ni identificadores de sesión.

## Recorrido sobre una misma reserva

Comprobación realizada localmente:

1. `GET /api/auth/csrf` respondió `200 OK` y entregó `<TOKEN_CSRF>`.
2. `POST /api/auth/login` respondió `200 OK` usando `<EMAIL_DE_PRUEBA>` y `<CLAVE_DE_PRUEBA>`.
3. El cliente conservó `<COOKIE_DE_SESION>` durante el recorrido.
4. Se renovó el token mediante una nueva petición `GET /api/auth/csrf`.
5. `PATCH /api/reservas/<ID_RESERVA>` con `{"estado":"confirmada"}` respondió `200 OK`.
6. `GET /api/reservas/<ID_RESERVA>` respondió `200 OK` y devolvió `estado: "confirmada"`.
7. Al recargar `/reservas`, la reserva reconocible mostró el estado **confirmada**.

No se documentan valores reales de contraseña, token, cookie, correo ni identificador.

## Resultados del clima

La aplicación devolvió datos externos de Open-Meteo durante la comprobación local.

### Página web `/clima`

- Estado HTTP: `200 OK`.
- Localidad reconocible: `Santa Maria`.
- Temperatura: `27.5 °C`.
- Viento: `23.1 km/h`.
- Momento del dato: `2026-12-24T23:15 UTC`.
- Fuente visible: **Open-Meteo**.

### API `GET /api/clima`

- Estado HTTP: `200 OK`.
- Dato reconocido coincidente con `/clima`: `Santa Maria`, `27.5 °C`, `23.1 km/h`.
- Fuente: `Open-Meteo`.

Ejemplo no sensible de respuesta:

```json
{
  "localidad": "Santa Maria",
  "momentoUtc": "<FECHA_Y_HORA_DEL_CLIMA>",
  "temperaturaC": "<TEMPERATURA_C>",
  "vientoKmh": "<VIENTO_KMH>",
  "fuente": "Open-Meteo"
}
```

## Pruebas web

| Prueba | Datos reemplazables | Resultado |
| :--- | :--- | :--- |
| Inicio de la aplicación | `<URL_BASE_PUBLICADA>` | `200 OK` |
| Registro de usuario | `<EMAIL_DE_PRUEBA>` y `<CLAVE_DE_PRUEBA>` | `201 Created` |
| Inicio de sesión | `<EMAIL_DE_PRUEBA>` y `<CLAVE_DE_PRUEBA>` | `200 OK` |
| Creación de reservas | `<NOMBRE_DE_PRUEBA>`, `<EMAIL_DE_PRUEBA>`, `<SALA_DE_PRUEBA>`, `<FECHA_DE_PRUEBA>`, `<TURNO_DE_PRUEBA>` y `<CANTIDAD_DE_PERSONAS>` | `OK` |
| Edición de reserva | `<ID_RESERVA>` y `<CANTIDAD_ACTUALIZADA>` | `OK` |
| Modificación desde otro usuario | `<ID_RESERVA_A>` y `<OTRO_USUARIO>` | `403 Forbidden`: no permite modificar una reserva ajena |
| Eliminación desde otro usuario | `<ID_RESERVA_A>` y `<OTRO_USUARIO>` | `403 Forbidden`: no permite eliminar una reserva ajena |

## Pruebas API

### 1. Obtener token CSRF

- Endpoint: `GET <URL_BASE>/api/auth/csrf`
- Resultado: `200 OK`

```json
{
  "csrfToken": "<TOKEN_CSRF>"
}
```

### 2. Inicio de sesión

- Endpoint: `POST <URL_BASE>/api/auth/login`
- Header: `X-CSRF-Token: <TOKEN_CSRF>`
- Cookie: `<COOKIE_DE_SESION>`

```json
{
  "email": "<EMAIL_DE_PRUEBA>",
  "clave": "<CLAVE_DE_PRUEBA>"
}
```

Resultado: `200 OK`.

```json
{
  "usuario": {
    "id": "<ID_USUARIO>",
    "email": "<EMAIL_DE_PRUEBA>"
  }
}
```

### 3. Crear reserva

- Endpoint: `POST <URL_BASE>/api/reservas/`
- Header: `X-CSRF-Token: <TOKEN_CSRF>`
- Cookie: `<COOKIE_DE_SESION>`

```json
{
  "estudiante": "<NOMBRE_DE_PRUEBA>",
  "email": "<EMAIL_DE_PRUEBA>",
  "sala": "<SALA_DE_PRUEBA>",
  "fecha": "<FECHA_DE_PRUEBA>",
  "turno": "<TURNO_DE_PRUEBA>",
  "personas": "<CANTIDAD_DE_PERSONAS>"
}
```

- Resultado: `201 Created`.
- La respuesta incluye `<ID_RESERVA>`, `<ID_PROPIETARIO>` y `estado: "pendiente"`.

### 4. Modificar una reserva

- Endpoint: `PATCH <URL_BASE>/api/reservas/<ID_RESERVA>`
- Header: `X-CSRF-Token: <TOKEN_CSRF_RENOVADO>`
- Cookie: `<COOKIE_DE_SESION>`

```json
{
  "estado": "confirmada"
}
```

- Resultado: `200 OK`.
- La respuesta conserva `<ID_RESERVA>` y devuelve `estado: "confirmada"`.

### 5. Obtener una reserva

- Endpoint: `GET <URL_BASE>/api/reservas/<ID_RESERVA>`
- Resultado: `200 OK`.
- El estado coincide con el valor actualizado.

### 6. Eliminar reserva

- Endpoint: `DELETE <URL_BASE>/api/reservas/<ID_RESERVA>`
- Resultado: `204 No Content`.

### 7. Cerrar sesión

- Endpoint: `POST <URL_BASE>/api/auth/salir`
- Resultado: `204 No Content`.

### 8. Inicio de sesión sin CSRF

- Endpoint: `POST <URL_BASE>/api/auth/login`
- Resultado: `403 Forbidden`.
- Motivo: `<TOKEN_CSRF_NO_ENVIADO_O_INVALIDO>`.

### 9. Intentos sobre una reserva ajena

- `PUT <URL_BASE>/api/reservas/<ID_RESERVA_A>`: `403 Forbidden`.
- `DELETE <URL_BASE>/api/reservas/<ID_RESERVA_A>`: `403 Forbidden`.
- Resultado esperado: `Solo la cuenta creadora puede realizar esta acción`.

## /clima y /api/clima  modo local
- GET http://localhost:3525/clima 
CLIMA_MODO=local
Fuente: ejemplo-local
Localidad: Santa Maria
Temperatura: 2.4 °C
Viento: 11.9 km/h
Momento: 2022-01-01T15:00
- GET http://localhost:3525/api/clima 
{
    "localidad": "Santa Maria",
    "momentoUtc": "2022-01-01T15:00",
    "temperaturaC": 2.4,
    "vientoKmh": 11.9,
    "fuente": "ejemplo-local"
}
