# Sistema de Reservas y Citas

Sistema de gestión de citas y reservas para negocios de servicios: catálogo de servicios, calendario de citas y control de clientes, con un dashboard de ingresos y ocupación.

## Funcionalidades

- Autenticación de usuarios con JWT
- Gestión de clientes con tiles de iniciales, búsqueda y paginación
- Catálogo de servicios con duración y precio
- Calendario mensual interactivo de citas: crear al hacer clic en un día, editar con acciones rápidas (confirmar, completar, cancelar)
- Dashboard con citas por estado, ingresos del mes y próximas citas
- Búsqueda global y notificaciones desde la barra superior
- Modo claro / oscuro

## Tecnologías

**Backend:** Node.js, Express, MySQL (mysql2), JWT, bcrypt
**Frontend:** React, TypeScript, Vite, Tailwind CSS v4, Recharts, Lucide Icons

## Estructura del proyecto

```
backend/    API REST (Express + MySQL)
frontend/   Interfaz de usuario (React + Vite)
```

## Instalación y ejecución local

### Requisitos

- Node.js 18+
- MySQL (por ejemplo, vía XAMPP)

### Backend

```bash
cd backend
npm install
cp .env.example .env   # completa tus propias credenciales de MySQL
npm run dev
```

El backend crea/usa la base de datos `reservas_db` definida en `.env`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

La aplicación quedará disponible en `http://localhost:5173`.

## Cuenta de prueba

- **Correo:** admin@reservas.test
- **Contraseña:** reservas2026
