# TP3 - Programación IV

Gestión de vehículos, conductores y viajes de una empresa de transporte.

Alumno: Ignacio Gordillo Greatti

## Estructura

- `backend/`: API REST con Express, MySQL (mysql2), express-validator, JWT y Passport.
- `frontend/`: Vite + React con CSS puro.

## Cómo levantarlo

### Base de datos

Ejecutar el archivo `backend/tablas.sql` en MySQL. Crea la base `tp3_transporte` con sus tablas.

### Backend

```
cd backend
npm install
```

Crear un archivo `.env` (hay un ejemplo en `.env.example`):

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=
DB_DATABASE=tp3_transporte
JWT_SECRET=algo_secreto
```

```
npm run dev
```

La API queda en `http://localhost:3000`. Para probarla están los archivos `.http` (extensión REST Client de VS Code).

### Frontend

```
cd frontend
npm install
npm run dev
```

Primero hay que registrarse desde la página de registro y después iniciar sesión.

## Rutas de la API

Todas menos `/auth` necesitan el token (`Authorization: Bearer <token>`). El token dura 4 horas.

| Método | Ruta | Descripción |
| --- | --- | --- |
| POST | /auth/registro | Registrar usuario |
| POST | /auth/login | Iniciar sesión (devuelve el token) |
| GET | /usuarios/perfil | Datos del usuario logueado |
| GET | /usuarios/:id | Datos de un usuario (solo el propio, si no 403) |
| GET, POST | /vehiculos | Listar / crear vehículos |
| GET, PUT, DELETE | /vehiculos/:id | Ver / modificar / eliminar vehículo |
| GET | /vehiculos/:id/viajes | Historial de viajes del vehículo y total de km |
| GET, POST | /conductores | Listar / crear conductores |
| GET, PUT, DELETE | /conductores/:id | Ver / modificar / eliminar conductor |
| GET | /conductores/:id/viajes | Historial de viajes del conductor y total de km |
| GET, POST | /viajes | Listar (filtros `vehiculoId` y `conductorId`) / registrar viaje |
| GET, PUT, DELETE | /viajes/:id | Ver / modificar / eliminar viaje |

## Páginas del frontend

- Inicio (pública), Ingresar y Registrarse.
- Vehículos: listado, alta, modificación y baja.
- Conductores: listado, alta, modificación y baja.
- Viajes: registro de viajes y consulta del historial por vehículo o conductor con el total de kilómetros.
