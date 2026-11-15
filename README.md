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
