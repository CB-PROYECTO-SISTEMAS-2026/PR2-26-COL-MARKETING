require("dotenv").config();
const express = require("express");
const mysql   = require("mysql2/promise");
const cors    = require("cors");

const app = express();
// Permite el frontend en localhost aunque cambie de puerto (3000, 3001, 3002, etc.)
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true); // requests tipo curl/postman
      if (/^http:\/\/localhost:\d+$/.test(origin)) return cb(null, true);
      return cb(new Error("Not allowed by CORS"));
    },
  })
);
app.use(express.json());

// ── Pool de conexión ───────────────────────────────────────────
const pool = mysql.createPool({
  host:               process.env.DB_HOST,
  port:               Number(process.env.DB_PORT),
  user:               process.env.DB_USER,
  password:           process.env.DB_PASSWORD,
  database:           process.env.DB_NAME,
  ssl:                { rejectUnauthorized: false },
  waitForConnections: true,
  connectionLimit:    10,
});

// ── Bootstrap (tablas auxiliares) ──────────────────────────────
async function ensureAuxTables() {
  // Invitaciones de registro (link controlado por Admin)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS InvitacionRegistro (
      idInvitacion   BIGINT PRIMARY KEY AUTO_INCREMENT,
      token          VARCHAR(80) NOT NULL UNIQUE,
      rol            TINYINT NOT NULL DEFAULT 1,
      creadoPor      BIGINT NULL,
      usadoPor       BIGINT NULL,
      usado          TINYINT NOT NULL DEFAULT 0,
      fechaCreacion  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      fechaUso       DATETIME NULL,
      expiraEn       DATETIME NULL
    )
  `);

  // Pagos simbólicos por defensa (no pasarela)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS PagoDefensa (
      idPago        BIGINT PRIMARY KEY AUTO_INCREMENT,
      idDefensa     BIGINT NOT NULL UNIQUE,
      estado        VARCHAR(20) NOT NULL DEFAULT 'pendiente',
      fechaRegistro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      fechaPago     DATETIME NULL,
      FOREIGN KEY (idDefensa) REFERENCES Defensa(idDefensa)
        ON DELETE CASCADE ON UPDATE CASCADE
    )
  `);
}
ensureAuxTables().catch((e) => console.error("Error ensureAuxTables:", e.message));

// ── Ping ───────────────────────────────────────────────────────
app.get("/api/ping", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT 1+1 AS result");
    res.json({ ok: true, result: rows[0].result });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ── Introspección de esquema (DEV) ─────────────────────────────
// Devuelve columnas para tablas clave (para evitar adivinar nombres de campos).
app.get("/api/admin/schema", async (req, res) => {
  const allow = new Set([
    "Usuario",
    "Defensa",
    "PerfilTesis",
    "Estudiante",
    "AsignacionDelegado",
    "Evidencia",
  ]);
  const raw = String(req.query.tables || "");
  const tables = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .filter((t) => allow.has(t));

  if (tables.length === 0) {
    return res.status(400).json({
      ok: false,
      mensaje: "Indica ?tables=Usuario,Defensa,... (tablas permitidas: Usuario,Defensa,PerfilTesis,Estudiante,AsignacionDelegado,Evidencia)",
    });
  }

  try {
    const out = {};
    for (const t of tables) {
      const [cols] = await pool.query(
        `SELECT COLUMN_NAME as name, DATA_TYPE as type, IS_NULLABLE as isNullable, COLUMN_KEY as colKey
         FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?
         ORDER BY ORDINAL_POSITION`,
        [t]
      );
      out[t] = cols;
    }
    res.json({ ok: true, schema: out });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ── Admin: Delegados ───────────────────────────────────────────
app.get("/api/admin/delegados", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT idUsuario, nombre, apellido, correo, telefono, activo, fechaCreacion
       FROM Usuario
       WHERE rol = 1
       ORDER BY fechaCreacion DESC`
    );
    res.json({ ok: true, delegados: rows });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post("/api/admin/delegados", async (req, res) => {
  const { nombre, apellido, correo, telefono, password } = req.body || {};
  if (!nombre || !apellido || !correo || !password) {
    return res.status(400).json({ ok: false, mensaje: "Faltan campos requeridos (nombre, apellido, correo, password)." });
  }
  try {
    const [r] = await pool.query(
      `INSERT INTO Usuario (rol, nombre, apellido, correo, telefono, hashContrasena, activo, fechaCreacion)
       VALUES (1, ?, ?, ?, ?, ?, 1, NOW())`,
      [nombre.trim(), apellido.trim(), correo.trim(), telefono || null, password]
    );
    res.status(201).json({ ok: true, idUsuario: r.insertId });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.put("/api/admin/delegados/:id", async (req, res) => {
  const { id } = req.params;
  const { nombre, apellido, correo, telefono, password } = req.body || {};
  if (!nombre || !apellido || !correo) {
    return res.status(400).json({ ok: false, mensaje: "Faltan campos requeridos (nombre, apellido, correo)." });
  }
  try {
    if (password && String(password).trim()) {
      await pool.query(
        `UPDATE Usuario
         SET nombre = ?, apellido = ?, correo = ?, telefono = ?, hashContrasena = ?
         WHERE idUsuario = ? AND rol = 1`,
        [nombre.trim(), apellido.trim(), correo.trim(), telefono || null, password, id]
      );
    } else {
      await pool.query(
        `UPDATE Usuario
         SET nombre = ?, apellido = ?, correo = ?, telefono = ?
         WHERE idUsuario = ? AND rol = 1`,
        [nombre.trim(), apellido.trim(), correo.trim(), telefono || null, id]
      );
    }
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// "Eliminar" lógico: desactivar (activo=0)
app.delete("/api/admin/delegados/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query("UPDATE Usuario SET activo = 0 WHERE idUsuario = ? AND rol = 1", [id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.put("/api/admin/usuario/:id/activo", async (req, res) => {
  const { id } = req.params;
  const { activo } = req.body || {};
  try {
    await pool.query("UPDATE Usuario SET activo = ? WHERE idUsuario = ?", [activo ? 1 : 0, id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ── Admin: Defensas + asignación ───────────────────────────────
app.get("/api/admin/defensas", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT
         d.idDefensa,
         d.fecha,
         d.lugar,
         d.estado,
         pt.titulo,
         e.nombre   AS nombreEstudiante,
         e.apellido AS apellidoEstudiante,
         ad.idAsignacion,
         ad.idDelegado,
         ad.estado  AS estadoAsignacion,
         u.nombre   AS nombreDelegado,
         u.apellido AS apellidoDelegado
       FROM Defensa d
       JOIN PerfilTesis pt ON d.idPerfil = pt.idPerfil
       JOIN Estudiante e   ON pt.idEstudiante = e.idEstudiante
       LEFT JOIN AsignacionDelegado ad ON ad.idDefensa = d.idDefensa
       LEFT JOIN Usuario u ON u.idUsuario = ad.idDelegado
       ORDER BY d.fecha DESC`
    );
    res.json({ ok: true, defensas: rows });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.put("/api/admin/defensas/:idDefensa/asignar", async (req, res) => {
  const { idDefensa } = req.params;
  const { idDelegado } = req.body || {};
  if (!idDelegado) return res.status(400).json({ ok: false, mensaje: "idDelegado requerido" });

  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    const [exist] = await conn.query(
      "SELECT idAsignacion FROM AsignacionDelegado WHERE idDefensa = ? LIMIT 1",
      [idDefensa]
    );

    if (exist.length === 0) {
      await conn.query(
        `INSERT INTO AsignacionDelegado (idDefensa, idDelegado, estado, fechaAsignacion)
         VALUES (?, ?, 'pendiente', NOW())`,
        [idDefensa, idDelegado]
      );
    } else {
      await conn.query(
        `UPDATE AsignacionDelegado
         SET idDelegado = ?, estado = 'pendiente', fechaAsignacion = NOW()
         WHERE idAsignacion = ?`,
        [idDelegado, exist[0].idAsignacion]
      );
    }

    await conn.commit();
    res.json({ ok: true });
  } catch (err) {
    try { if (conn) await conn.rollback(); } catch (_) {}
    res.status(500).json({ ok: false, error: err.message });
  } finally {
    try { if (conn) conn.release(); } catch (_) {}
  }
});

// ── Admin: Invitaciones ────────────────────────────────────────
function makeToken(len = 40) {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let t = "";
  for (let i = 0; i < len; i++) t += chars[Math.floor(Math.random() * chars.length)];
  return t;
}

app.get("/api/admin/invitaciones", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT idInvitacion, token, rol, usado, fechaCreacion, fechaUso, expiraEn, creadoPor, usadoPor
       FROM InvitacionRegistro
       ORDER BY fechaCreacion DESC
       LIMIT 100`
    );
    res.json({ ok: true, invitaciones: rows });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post("/api/admin/invitaciones", async (req, res) => {
  const { creadoPor, expiraEn } = req.body || {};
  try {
    const token = makeToken(48);
    await pool.query(
      `INSERT INTO InvitacionRegistro (token, rol, creadoPor, expiraEn)
       VALUES (?, 1, ?, ?)`,
      [token, creadoPor || null, expiraEn || null]
    );
    res.status(201).json({ ok: true, token });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Registro controlado por token
app.post("/api/register", async (req, res) => {
  const { token, nombre, apellido, correo, telefono, password } = req.body || {};
  if (!token || !nombre || !apellido || !correo || !password) {
    return res.status(400).json({ ok: false, mensaje: "Faltan campos requeridos." });
  }
  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    const [inv] = await conn.query(
      `SELECT idInvitacion, usado, expiraEn
       FROM InvitacionRegistro
       WHERE token = ?
       LIMIT 1`,
      [token]
    );
    if (inv.length === 0) return res.status(404).json({ ok: false, mensaje: "Invitación no encontrada" });
    if (inv[0].usado) return res.status(409).json({ ok: false, mensaje: "Invitación ya usada" });
    if (inv[0].expiraEn && new Date(inv[0].expiraEn) < new Date()) {
      return res.status(410).json({ ok: false, mensaje: "Invitación expirada" });
    }

    const [u] = await conn.query(
      `INSERT INTO Usuario (rol, nombre, apellido, correo, telefono, hashContrasena, activo, fechaCreacion)
       VALUES (1, ?, ?, ?, ?, ?, 1, NOW())`,
      [nombre.trim(), apellido.trim(), correo.trim(), telefono || null, password]
    );
    const idUsuario = u.insertId;

    await conn.query(
      `UPDATE InvitacionRegistro
       SET usado = 1, usadoPor = ?, fechaUso = NOW()
       WHERE idInvitacion = ?`,
      [idUsuario, inv[0].idInvitacion]
    );

    await conn.commit();
    res.status(201).json({ ok: true, idUsuario });
  } catch (err) {
    try { if (conn) await conn.rollback(); } catch (_) {}
    res.status(500).json({ ok: false, error: err.message });
  } finally {
    try { if (conn) conn.release(); } catch (_) {}
  }
});

// ── Admin: Pagos ────────────────────────────────────────────────
app.get("/api/admin/pagos", async (req, res) => {
  const estado = (req.query.estado || "pendiente").toString();
  const estadoNorm = estado === "pagado" ? "pagado" : "pendiente";
  try {
    const [rows] = await pool.query(
      `SELECT
         d.idDefensa,
         d.fecha,
         d.lugar,
         d.estado,
         pt.titulo,
         e.nombre AS nombreEstudiante,
         e.apellido AS apellidoEstudiante,
         COALESCE(pd.estado, 'pendiente') AS estadoPago,
         pd.fechaPago
       FROM Defensa d
       JOIN PerfilTesis pt ON d.idPerfil = pt.idPerfil
       JOIN Estudiante e ON pt.idEstudiante = e.idEstudiante
       LEFT JOIN PagoDefensa pd ON pd.idDefensa = d.idDefensa
       WHERE d.estado = 'completada'
         AND COALESCE(pd.estado, 'pendiente') = ?
       ORDER BY d.fecha DESC`,
      [estadoNorm]
    );
    res.json({ ok: true, pagos: rows });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.put("/api/admin/pagos/:idDefensa/marcar", async (req, res) => {
  const { idDefensa } = req.params;
  const { estado } = req.body || {};
  const estadoNorm = estado === "pagado" ? "pagado" : "pendiente";
  try {
    const [exist] = await pool.query("SELECT idPago FROM PagoDefensa WHERE idDefensa = ? LIMIT 1", [idDefensa]);
    if (exist.length === 0) {
      await pool.query(
        `INSERT INTO PagoDefensa (idDefensa, estado, fechaPago)
         VALUES (?, ?, ?)`,
        [idDefensa, estadoNorm, estadoNorm === "pagado" ? new Date() : null]
      );
    } else {
      await pool.query(
        `UPDATE PagoDefensa SET estado = ?, fechaPago = ? WHERE idDefensa = ?`,
        [estadoNorm, estadoNorm === "pagado" ? new Date() : null, idDefensa]
      );
    }
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ── LOGIN ──────────────────────────────────────────────────────
// Nota: en producción usa bcrypt para comparar contraseñas
app.post("/api/login", async (req, res) => {
  const { correo, password } = req.body;

  if (!correo || !password) {
    return res.status(400).json({ ok: false, mensaje: "Correo y contraseña requeridos" });
  }

  try {
    const [rows] = await pool.query(
      `SELECT idUsuario, rol, nombre, apellido, correo, telefono, activo
       FROM Usuario
       WHERE correo = ? AND hashContrasena = ? AND activo = 1`,
      [correo, password]
    );

    if (rows.length === 0) {
      return res.status(401).json({ ok: false, mensaje: "Correo o contraseña incorrectos" });
    }

    const usuario = rows[0];
    const rolNombre = usuario.rol === 0 ? "Admin" : "Delegado";

    res.json({
      ok: true,
      usuario: {
        id:       usuario.idUsuario,
        nombre:   usuario.nombre,
        apellido: usuario.apellido,
        correo:   usuario.correo,
        telefono: usuario.telefono,
        rol:      usuario.rol,
        rolNombre,
      },
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ── Defensas asignadas al delegado ─────────────────────────────
app.get("/api/defensas/:idDelegado", async (req, res) => {
  const { idDelegado } = req.params;
  try {
    const [rows] = await pool.query(
      `SELECT
         d.idDefensa,
         d.fecha,
         d.lugar,
         d.estado,
         pt.titulo,
         e.nombre   AS nombreEstudiante,
         e.apellido AS apellidoEstudiante,
         ad.estado  AS estadoAsignacion
       FROM AsignacionDelegado ad
       JOIN Defensa        d  ON ad.idDefensa   = d.idDefensa
       JOIN PerfilTesis    pt ON d.idPerfil      = pt.idPerfil
       JOIN Estudiante     e  ON pt.idEstudiante = e.idEstudiante
       WHERE ad.idDelegado = ?
       ORDER BY d.fecha DESC`,
      [idDelegado]
    );
    res.json({ ok: true, defensas: rows });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ── Todas las defensas (Admin) ─────────────────────────────────
app.get("/api/defensas", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT
         d.idDefensa,
         d.fecha,
         d.lugar,
         d.estado,
         pt.titulo,
         e.nombre   AS nombreEstudiante,
         e.apellido AS apellidoEstudiante
       FROM Defensa     d
       JOIN PerfilTesis pt ON d.idPerfil      = pt.idPerfil
       JOIN Estudiante  e  ON pt.idEstudiante = e.idEstudiante
       ORDER BY d.fecha DESC`
    );
    res.json({ ok: true, defensas: rows });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ── Crear nueva defensa (Admin) ────────────────────────────────
// Crea Estudiante + PerfilTesis + Defensa en una transacción
app.post("/api/defensas", async (req, res) => {
  const {
    estudianteNombre,
    estudianteApellido,
    titulo,
    fecha, // ISO string o formato compatible MySQL DATETIME
    lugar,
  } = req.body || {};

  if (!estudianteNombre || !estudianteApellido || !titulo || !fecha) {
    return res.status(400).json({
      ok: false,
      mensaje: "Faltan campos requeridos (nombre, apellido, título, fecha).",
    });
  }

  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    const [insEst] = await conn.query(
      "INSERT INTO Estudiante (nombre, apellido) VALUES (?, ?)",
      [estudianteNombre, estudianteApellido]
    );
    const idEstudiante = insEst.insertId;

    const [insPerfil] = await conn.query(
      "INSERT INTO PerfilTesis (titulo, idEstudiante) VALUES (?, ?)",
      [titulo, idEstudiante]
    );
    const idPerfil = insPerfil.insertId;

    const [insDef] = await conn.query(
      "INSERT INTO Defensa (fecha, lugar, estado, idPerfil) VALUES (?, ?, ?, ?)",
      [fecha, lugar || null, "programada", idPerfil]
    );
    const idDefensa = insDef.insertId;

    await conn.commit();

    res.status(201).json({
      ok: true,
      defensa: {
        idDefensa,
        fecha,
        lugar: lugar || null,
        estado: "programada",
        titulo,
        nombreEstudiante: estudianteNombre,
        apellidoEstudiante: estudianteApellido,
      },
    });
  } catch (err) {
    try {
      if (conn) await conn.rollback();
    } catch (_) {}
    res.status(500).json({ ok: false, error: err.message });
  } finally {
    try {
      if (conn) conn.release();
    } catch (_) {}
  }
});

app.listen(5000, () => console.log(" Backend corriendo en http://localhost:5000"));

// ── Actualizar estado de asignación (aceptar/rechazar) ─────────
app.put("/api/asignacion/:id/estado", async (req, res) => {
  const { id } = req.params;
  const { estado, justificacion } = req.body;
  try {
    await pool.query(
      "UPDATE AsignacionDelegado SET estado = ? WHERE idAsignacion = ?",
      [estado, id]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ── Completar defensa ──────────────────────────────────────────
app.put("/api/asignacion/:id/completar", async (req, res) => {
  const { id } = req.params;
  const { comentarios } = req.body;
  try {
    await pool.query(
      "UPDATE AsignacionDelegado SET estado = 'completada' WHERE idAsignacion = ?",
      [id]
    );
    // Obtener idDefensa
    const [rows] = await pool.query(
      "SELECT idDefensa FROM AsignacionDelegado WHERE idAsignacion = ?", [id]
    );
    if (rows.length > 0) {
      await pool.query(
        "UPDATE Defensa SET estado = 'completada' WHERE idDefensa = ?",
        [rows[0].idDefensa]
      );
      // Insertar evidencia con comentario si hay
      if (comentarios) {
        await pool.query(
          "INSERT INTO Evidencia (idAsignacion, urlArchivo) VALUES (?, ?)",
          [id, comentarios]
        );
      }
    }
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ── Cambiar contraseña ─────────────────────────────────────────
app.put("/api/usuario/:id/password", async (req, res) => {
  const { id } = req.params;
  const { actual, nueva } = req.body;
  try {
    const [rows] = await pool.query(
      "SELECT idUsuario FROM Usuario WHERE idUsuario = ? AND hashContrasena = ?",
      [id, actual]
    );
    if (rows.length === 0)
      return res.status(401).json({ ok: false, mensaje: "Contraseña actual incorrecta" });
    await pool.query(
      "UPDATE Usuario SET hashContrasena = ? WHERE idUsuario = ?",
      [nueva, id]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});