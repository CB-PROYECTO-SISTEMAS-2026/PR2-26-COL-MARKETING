# Manual Técnico

# Gestión de Defensas Públicas para el Colegio de Marketing

---

# 1. Introducción

El presente documento describe de manera técnica el funcionamiento, arquitectura, instalación y despliegue del sistema **“Gestión de Defensas Públicas para el Colegio de Marketing”**.

La aplicación fue desarrollada con el objetivo de digitalizar y automatizar los procesos académicos relacionados con las defensas públicas, permitiendo una administración más eficiente, organizada y segura.

---

# 2. Objetivo del Proyecto

El sistema tiene como finalidad gestionar defensas públicas académicas mediante una plataforma web progresiva (PWA) que permita:

* Gestionar defensas académicas.
* Asignar delegados responsables.
* Enviar notificaciones automáticas.
* Registrar evidencias digitales.
* Mantener historial y trazabilidad.
* Facilitar el acceso desde dispositivos móviles.

---

# 3. Descripción General del Sistema

La plataforma permite que administradores y delegados interactúen dentro de un entorno centralizado.

## Administradores

Los administradores pueden:

* Crear defensas.
* Asignar delegados.
* Gestionar convocatorias.
* Enviar recordatorios.
* Supervisar evidencias.
* Gestionar usuarios.

## Delegados

Los delegados pueden:

* Iniciar sesión.
* Revisar convocatorias.
* Aceptar o rechazar asignaciones.
* Subir evidencias.
* Consultar defensas completadas.
* Recibir notificaciones push.

El sistema incorpora soporte PWA y notificaciones push para mejorar la experiencia móvil.

---

# 4. Arquitectura del Software

La solución utiliza una arquitectura **Full Stack** basada en **Next.js App Router**.

## Frontend

* React
* TypeScript
* CSS modular
* Componentes reutilizables

## Backend

* API Routes de Next.js
* Arquitectura desacoplada
* Lógica organizada en `src/server`

## Base de Datos

* MySQL
* Hosting en Aiven Cloud

## Notificaciones

* Web Push API
* Service Workers
* Claves VAPID

## Hosting

Compatible con:

* Vercel
* Render

---

# 5. Estructura del Proyecto

```txt
src/
│
├── app/
│   ├── admin/
│   ├── delegado/
│   └── api/
│
├── components/
│
├── server/
│
├── lib/
│
└── public/
```

## Descripción

| Carpeta            | Descripción                                   |
| ------------------ | --------------------------------------------- |
| `src/app/admin`    | Interfaces del administrador                  |
| `src/app/delegado` | Interfaces del delegado                       |
| `src/app/api`      | Endpoints backend                             |
| `src/components`   | Componentes reutilizables                     |
| `src/server`       | Lógica de negocio                             |
| `src/lib`          | Configuraciones y utilidades                  |
| `public`           | Recursos estáticos, manifest y service worker |

---

# 6. Tecnologías Utilizadas

## Lenguajes

* TypeScript
* JavaScript
* SQL

## Frameworks

* Next.js
* React

## Librerías

* mysql2
* bcryptjs
* web-push

## Herramientas

* GitHub
* Vercel
* Render
* Aiven

---

# 7. Base de Datos

El sistema utiliza **MySQL** como motor principal de almacenamiento.

## Tablas principales

* Usuario
* Defensa
* AsignacionDelegado
* Evidencia
* SuscripcionPush
* Pago
* Auditoria

La conexión se realiza mediante `mysql2` utilizando variables de entorno seguras.

---

# 8. Requisitos del Sistema

## Cliente

* Navegador moderno
* Android, Windows o iOS
* Conexión a internet

## Servidor

* Node.js 18+
* MySQL 8+
* Hosting compatible con Next.js

---

# 9. Variables de Entorno

```env
DB_HOST=
DB_PORT=
DB_USER=
DB_PASSWORD=
DB_NAME=

NEXT_PUBLIC_APP_URL=

VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=
VAPID_SUBJECT=
```

---

# 10. Instalación y Configuración

## 1. Clonar repositorio

```bash
git clone URL_DEL_REPOSITORIO
```

## 2. Instalar dependencias

```bash
npm install
```

## 3. Configurar variables de entorno

Crear:

```txt
.env.local
```

## 4. Ejecutar proyecto

```bash
npm run dev
```

## 5. Abrir aplicación

```txt
http://localhost:3000
```

---

# 11. Hosting y Despliegue

El sistema puede desplegarse utilizando:

* Vercel
* Render

## Procedimiento

1. Conectar el repositorio GitHub.
2. Configurar variables de entorno.
3. Realizar deploy.
4. Configurar dominio y HTTPS.
5. Probar notificaciones push.

---

# 12. Notificaciones Push

Las notificaciones push permiten enviar recordatorios de defensas pendientes incluso cuando la aplicación se encuentra cerrada.

## Tecnologías utilizadas

* Service Worker
* Web Push API
* Claves VAPID

Las suscripciones se almacenan en la tabla:

```txt
SuscripcionPush
```

---

# 13. Progressive Web App (PWA)

La aplicación funciona como una **PWA**, permitiendo:

* Instalación en dispositivos móviles.
* Acceso desde pantalla de inicio.
* Funcionamiento similar a una aplicación nativa.
* Notificaciones push.
* Caché parcial mediante Service Worker.

---

# 14. Seguridad

La seguridad del sistema incluye:

* Contraseñas cifradas con bcryptjs.
* Variables sensibles protegidas mediante `.env`.
* Validación de formularios.
* Tokens privados para invitaciones.
* Uso de HTTPS en producción.

---

# 15. Flujo General del Sistema

```txt
1. El administrador registra una defensa.
2. El sistema asigna un delegado.
3. El delegado recibe una notificación.
4. El delegado acepta o rechaza.
5. El delegado sube evidencias.
6. El sistema registra la defensa como completada.
```

---

# 16. Roles del Sistema

## Administrador

* Gestión completa del sistema.

## Delegado

* Gestión de convocatorias y evidencias.

---

# 17. Credenciales de Prueba

## Administrador

```txt
correo: admin@test.com
contraseña: admin123
```

## Delegado

```txt
correo: delegado@test.com
contraseña: delegado123
```

---

# 18. Dockerización

El proyecto puede ejecutarse mediante **Docker Compose** utilizando contenedores para:

* Frontend
* Backend/API
* Base de datos

## Ejecución

```bash
docker compose up --build
```

---

# 19. Bibliografía

* [https://nextjs.org/docs](https://nextjs.org/docs)
* [https://developer.mozilla.org](https://developer.mozilla.org)
* [https://web.dev/progressive-web-apps](https://web.dev/progressive-web-apps)
* [https://vercel.com/docs](https://vercel.com/docs)
* [https://render.com/docs](https://render.com/docs)
* [https://github.com](https://github.com)

---

# 20. Conclusión

El sistema desarrollado permite modernizar el proceso de gestión de defensas públicas académicas mediante tecnologías modernas, proporcionando una solución escalable, segura y accesible desde dispositivos móviles.

La integración de PWA y notificaciones push mejora significativamente la experiencia del usuario y optimiza la comunicación entre administradores y delegados.
