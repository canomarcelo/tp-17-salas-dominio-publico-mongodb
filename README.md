# tp-17-salas-dominio-publico-mongodb

**Fecha de actualización:** 24/12/2026  
**Commit:** `76a349b51735611bf1b03d016087d345f339f98d` (`76a349b`, `AgregadoArchivovercel`)

Aplicación Express para gestionar reservas de salas del dominio público, autenticación de usuarios y consulta del clima.

---

## Requisitos

- Node.js 20 o superior
- npm
- Una base de datos MongoDB local o MongoDB Atlas

## Variables de entorno

Copie el archivo de ejemplo y configure sus valores:

```powershell
Copy-Item .env.example .env
```

Ejemplo de `.env`:

```dotenv
PORT=3500
NODE_ENV=development
CLIMA_MODO=local
MONGODB_URI="mongodb+srv://usuario:contrasena@cluster.ejemplo.mongodb.net/reservas"
SESSION_SECRET="reemplazar-por-un-secreto-aleatorio-de-al-menos-32-caracteres"
```

| Variable | Descripción | Valor de ejemplo |
| :--- | :--- | :--- |
| `PORT` | Puerto HTTP local de la aplicación. Si se omite, usa `3500`. | `3500` |
| `NODE_ENV` | Entorno de ejecución. En producción habilita cookies seguras y registros combinados. | `development` |
| `CLIMA_MODO` | Fuente del clima: `local` usa el JSON incluido y `externo` consulta Open-Meteo. | `local` |
| `MONGODB_URI` | URI válida de MongoDB (`mongodb://` o `mongodb+srv://`). | `mongodb+srv://usuario:contrasena@cluster.ejemplo.mongodb.net/reservas` |
| `SESSION_SECRET` | Secreto usado para firmar las sesiones. Debe tener al menos 32 caracteres. | `cambiar-por-un-valor-seguro-de-32-o-mas-caracteres` |

## Instrucciones de arranque

1. Instale las dependencias:

```powershell
npm install
```

2. Cree y complete el archivo `.env`:

```powershell
Copy-Item .env.example .env
```

3. Compruebe la conexión con MongoDB:

```powershell
npm run comprobardb
```

4. Inicie la aplicación:

```powershell
npm start
```

La aplicación quedará disponible en `http://localhost:3500` si no se modificó `PORT`.

## Scripts disponibles

| Comando | Acción |
| :--- | :--- |
| `npm start` | Inicia el servidor local. |
| `npm run comprobardb` | Comprueba y luego cierra la conexión con MongoDB. |
| `npm run validar` | Valida los datos de una reserva de ejemplo sin guardarla. |
| `npm run crear` | Crea una reserva de ejemplo en MongoDB. |
| `npm run listar` | Lista las reservas guardadas en MongoDB. |
| `npm test` | Ejecuta las pruebas con el runner integrado de Node.js. |
| `npm run format:check` | Comprueba el formato de los archivos fuente y scripts. |
| `npm run lint` | Ejecuta ESLint sobre los archivos fuente y scripts. |
| `npm run check` | Ejecuta la comprobación de formato y lint. |

## Pruebas

Ejecute la prueba automatizada con:

```powershell
npm test
```

También puede comprobar la conexión y el estado de la aplicación antes de usarla:

```powershell
npm run comprobardb
npm run validar
```

Para validar el proyecto completo:

```powershell
npm run check
npm test
```

La aplicación incluye pruebas manuales de interfaz y API documentadas en las secciones siguientes.

---

Documentación de ejemplos y pruebas realizadas sobre la aplicación desplegada en:  
**URL Base:** `https://tp-17-salas-dominio-publico-mongodb.vercel.app/`

---

## Ejemplos y Pruebas Web

| Petición / Acción | URL y Datos | Resultado |
| :--- | :--- | :--- |
| **Inicio App navegador** | `https://tp-17-salas-dominio-publico-mongodb.vercel.app/` | Ok |
| **Creación Usuario web (Ana)** | `https://tp-17-salas-dominio-publico-mongodb.vercel.app/auth/registro`<br>• **Usuario:** `ana@example.com`<br>• **Password:** `Aula-15-Ana-demo` | Ok |
| **Iniciar sesión** (con cuenta creada anteriormente) | `https://tp-17-salas-dominio-publico-mongodb.vercel.app/auth/login` | Ok |
| **Creación de 3 reservas** | `https://tp-17-salas-dominio-publico-mongodb.vercel.app/reservas/nueva`<br><br>1. **Estudiante:** marcelo ejemplo \| **Email:** `marceloejemplo@ejemplo.com` \| **Sala:** Sala Norte \| **Fecha:** 30/12/2026 \| **Turno:** Mañana \| **Personas:** 3<br>2. **Estudiante:** carlos ejemplo \| **Email:** `carlosejemplo@ejemplo.com` \| **Sala:** Sala Sur \| **Fecha:** 25/12/2026 \| **Turno:** Tarde \| **Personas:** 3<br>3. **Estudiante:** rosario ejemplo \| **Email:** `rosarioejemplo@ejemplo.com` \| **Sala:** Sala Multimedia \| **Fecha:** 28/12/2026 \| **Turno:** Noche \| **Personas:** 2 | Ok |
| **Editar reserva** | `https://tp-17-salas-dominio-publico-mongodb.vercel.app/reservas/6b2d96201fa8a47dd3ead864/editar`<br>• **Personas:** 4 | Ok |
| **Creación Usuario web (Bruno)** | `https://tp-17-salas-dominio-publico-mongodb.vercel.app/auth/registro`<br>• **Usuario:** `bruno@example.com`<br>• **Password:** `Aula-15-Bruno-demo` | Ok |
| **Modificar reserva de Ana con Usuario Bruno** | `https://tp-17-salas-dominio-publico-mongodb.vercel.app/reservas/6b2d96201fa8a47dd3ead864` | No permite. |
| **Creación de Reserva usuario Bruno** | `https://tp-17-salas-dominio-publico-mongodb.vercel.app/reservas/nueva`<br>• **Estudiante:** juan ejemplo \| **Email:** `juanjemplo@ejemplo.com` \| **Sala:** Sala Norte \| **Fecha:** 26/12/2026 \| **Turno:** Mañana \| **Personas:** 5 | Ok |

---

## Ejemplos y Pruebas API

### 1. Petición de token CSRF
* **Endpoint:** `GET https://tp-17-salas-dominio-publico-mongodb.vercel.app/api/auth/csrf`
* **Resultado:**
```json
{
  "csrfToken": "f24799e30926d624f2df65e25c4da38f8aaa093f2a3c846c2d8f84c66e368e33"
}
```

### 2. Logueo con cuenta Ana
* **Endpoint:** `POST https://tp-17-salas-dominio-publico-mongodb.vercel.app/api/auth/login`
* **Body:**
```json
{
  "email": "ana@example.com",
  "clave": "Aula-15-Ana-demo"
}
```
* **Resultado (`200 OK`):**
```json
{
  "usuario": {
    "id": "6b2d94dee6d64bd4834ce1a9",
    "email": "ana@example.com"
  }
}
```

### 3. Crear reserva (`POST`)
* **Endpoint:** `POST https://tp-17-salas-dominio-publico-mongodb.vercel.app/api/reservas/`
* **Body:**
```json
{
  "estudiante": "Bruno Ejemplo",
  "email": "Bruno@example.com",
  "sala": "Sala Sur",
  "fecha": "2026-12-25",
  "turno": "Tarde",
  "personas": 3
}
```
* **Resultado (`201 Created`):**
```json
{
  "id": "6b2d9f4146073f0df598364c",
  "propietario": "6b2d94dee6d64bd4834ce1a9",
  "estudiante": "Bruno Ejemplo",
  "sala": "Sala Sur",
  "fecha": "2026-12-25",
  "turno": "Tarde",
  "personas": 3,
  "estado": "pendiente"
}
```

### 4. Modificar reserva (`PUT`)
* **Endpoint:** `PUT https://tp-17-salas-dominio-publico-mongodb.vercel.app/api/reservas/6b2d9f4146073f0df598364c`
* **Body:**
```json
{
  "estudiante": "Ana Albarracin2",
  "email": "ana.alba2@example.com",
  "sala": "Sala Norte",
  "fecha": "2027-01-10",
  "turno": "Mañana",
  "personas": 2,
  "estado": "confirmada"
}
```
* **Resultado (`200 OK`):**
```json
{
  "id": "6b2d9f4146073f0df598364c",
  "propietario": "6b2d94dee6d64bd4834ce1a9",
  "estudiante": "Ana Albarracin2",
  "sala": "Sala Norte",
  "fecha": "2027-01-10",
  "turno": "Mañana",
  "personas": 2,
  "estado": "confirmada"
}
```

### 5. Eliminar reserva (`DELETE`)
* **Endpoint:** `DELETE https://tp-17-salas-dominio-publico-mongodb.vercel.app/api/reservas/6b2d9f4146073f0df598364c`
* **Resultado:** `204 No Content`

### 6. Cerrar sesión (`POST`)
* **Endpoint:** `POST https://tp-17-salas-dominio-publico-mongodb.vercel.app/api/auth/salir`
* **Resultado:** `204 No Content`

### 7. Logueo cuenta Bruno sin pedir token
* **Endpoint:** `POST https://tp-17-salas-dominio-publico-mongodb.vercel.app/api/auth/login`
* **Body:**
```json
{
  "email": "bruno@example.com",
  "clave": "Aula-15-Bruno-demo"
}
```
* **Resultado (`403 Forbidden`):**
```json
{
  "error": "La verificación del formulario venció o no es válida. Volvé a abrirlo."
}
```

### 8. Solicitud de token CSRF
* **Endpoint:** `GET https://tp-17-salas-dominio-publico-mongodb.vercel.app/api/auth/csrf`
* **Resultado (`200 OK`):**
```json
{
  "csrfToken": "f5f5c7add13a2c834c68d2eba230c0ccc3361dad55a486f6a7da7781faab10b9"
}
```

### 9. Logueo cuenta Bruno con token
* **Endpoint:** `POST https://tp-17-salas-dominio-publico-mongodb.vercel.app/api/auth/login`
* **Body:**
```json
{
  "email": "bruno@example.com",
  "clave": "Aula-15-Bruno-demo"
}
```
* **Resultado (`200 OK`):**
```json
{
  "usuario": {
    "id": "6b2d9bc146073f0df598364a",
    "email": "bruno@example.com"
  }
}
```

### 10. Intento de `PUT` a reserva de Ana desde la cuenta de Bruno
* **Endpoint:** `PUT https://tp-17-salas-dominio-publico-mongodb.vercel.app/api/reservas/6b2d969b1fa8a47dd3ead865`
* **Body:**
```json
{
  "estudiante": "Bruno Albarracin",
  "email": "bruno.alba2@example.com",
  "sala": "Sala Norte",
  "fecha": "2027-01-10",
  "turno": "Mañana",
  "personas": 2,
  "estado": "confirmada"
}
```
* **Resultado (`403 Forbidden`):**
```json
{
  "error": "Solo la cuenta creadora puede realizar esta acción."
}
```

### 11. Intento de `DELETE` a reserva de Ana desde la cuenta de Bruno
* **Endpoint:** `DELETE https://tp-17-salas-dominio-publico-mongodb.vercel.app/api/reservas/6b2d969b1fa8a47dd3ead865`
* **Resultado (`403 Forbidden`):**
```json
{
  "error": "Solo la cuenta creadora puede realizar esta acción."
}
```