# Pedidos Realtime (Node + Socket.IO + MongoDB)
Proyecto ejemplo con persistencia en MongoDB para practicar comunicación en tiempo real entre Mozos y Cocineros.

## Requisitos
- Node.js (v18+ recomendado)
- MongoDB (local o Atlas)
- npm

## Instalación y ejecución
1. Descomprime el proyecto.
2. En la carpeta del proyecto: `npm install`
3. Configura la variable de entorno `MONGODB_URI` (opcional, por defecto usa mongodb://127.0.0.1:27017/pedidos)
   - Ejemplo local: `export MONGODB_URI="mongodb://127.0.0.1:27017/pedidos"` (Linux/macOS)
   - Windows (PowerShell): `$env:MONGODB_URI = "mongodb://127.0.0.1:27017/pedidos"`
4. Inicia el servidor: `npm start`
5. Abre `http://localhost:3000` en dos pestañas: una como Mozo y otra como Cocinero (usa las credenciales seed: mozo1/1234, cocinero1/admin)

## Notas
- Este proyecto es para fines educativos. No usar en producción sin mejorar autenticación, hashing de contraseñas, validaciones y manejo de errores.
- Si quieres, puedo adaptar el seed para crear usuarios vía API o agregar JWT para autenticación.
