# Hybridge Blog · Endpoints protegidos

Passport.js verifica un JWT Bearer antes de ejecutar las operaciones de escritura. Las consultas `GET` son públicas. El proyecto usa Express, Sequelize y SQLite.

| Método | Autores | Publicaciones |
|---|---|---|
| `POST` | `/api/authors` | `/api/posts` |
| `PATCH` | `/api/authors/:id` | `/api/posts/:id` |
| `DELETE` | `/api/authors/:id` | `/api/posts/:id` |

## Probar con Postman

Desde PowerShell, en la carpeta del proyecto, ejecuta estos comandos en la misma terminal.

```powershell
npm ci
$env:JWT_SECRET = node -p "require('node:crypto').randomBytes(32).toString('hex')"
npm run token --silent
npm start
```

El comando `npm run token --silent` genera un JWT de práctica con una hora de vigencia. Cópialo desde tu terminal a **Authorization → Bearer Token** en Postman.

1. Envía `POST http://localhost:3000/api/authors` con `{"name":"Autor de prueba"}` y el token. La respuesta es `201`.
2. Usa el ID del autor para enviar `POST http://localhost:3000/api/posts` con un cuerpo como `{"title":"Primera publicación","content":"Texto","authorId":1}`.
3. Usa los IDs devueltos en las rutas `PATCH` y `DELETE`. Las solicitudes de escritura con un token ausente, inválido o vencido reciben `401`.
4. Prueba `GET /api/authors` o `GET /api/posts` desde Postman con la autorización desactivada. Ambas consultas responden `200`.

La clave de firma se configura con `JWT_SECRET`. El token de prueba se genera desde la terminal del proyecto.

## Demostración en Render

El archivo `render.yaml` configura un servicio web gratuito y genera su propia clave de firma. La ruta `/` muestra las colecciones públicas. Render comprueba la disponibilidad del servicio consultando `GET /api/posts`.

La demo empieza con una base SQLite vacía. El almacenamiento local de Render es temporal y los datos de la demo se reinician al reiniciar o desplegar el servicio.
