const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const path = require("path");
const { validateEnvironment, getConfig } = require("./src/config/environment");
const atsController     = require("./src/controllers/ats-controller");
const gmailController   = require("./src/controllers/gmail-controller");
const inboxController   = require("./src/controllers/inbox-controller");
const imapService       = require("./src/services/imap-service");
const { errorHandler }  = require("./src/middleware/error-handler");

// Validar que las variables de entorno obligatorias esten presentes
try {
  validateEnvironment();
} catch (error) {
  console.warn(
    `[ADVERTENCIA] ${error.message}\n` +
      "La API key puede proporcionarse desde la interfaz web."
  );
}

const config = getConfig();
const app = express();

// Middleware global
// Cabeceras de seguridad. La CSP queda desactivada: las paginas del laboratorio usan scripts y
// estilos en linea y activarla las romperia sin una reescritura del frontend.
app.use(helmet({ contentSecurityPolicy: false }));

// CORS: el frontend se sirve desde este mismo servidor (mismo origen), asi que por defecto no se
// habilita ningun origen externo. CORS_ORIGINS="http://a.com,http://b.com" agrega los que hagan falta.
const corsOrigins = (process.env.CORS_ORIGINS || "").split(",").map((o) => o.trim()).filter(Boolean);
app.use(cors({ origin: corsOrigins.length ? corsOrigins : false }));

// Limite simple de peticiones por IP a la API (protege la API key de Groq de un uso abusivo)
const ventanaMs = 60 * 1000;
const maxPorVentana = Number(process.env.RATE_LIMIT_PER_MIN || 60);
const contadores = new Map();
app.use("/api", (req, res, next) => {
  const ahora = Date.now();
  const e = contadores.get(req.ip);
  if (!e || ahora - e.inicio > ventanaMs) {
    contadores.set(req.ip, { inicio: ahora, n: 1 });
    return next();
  }
  e.n += 1;
  if (e.n > maxPorVentana) {
    res.set("Retry-After", String(Math.ceil((e.inicio + ventanaMs - ahora) / 1000)));
    return res.status(429).json({ error: "Demasiadas solicitudes. Intentá de nuevo en un minuto." });
  }
  return next();
});
setInterval(() => { const l = Date.now() - ventanaMs; for (const [k, v] of contadores) if (v.inicio < l) contadores.delete(k); }, ventanaMs).unref();
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Archivos estaticos del frontend
app.use(express.static(path.join(__dirname, "public")));

// Rutas de la API
app.use("/api", atsController);
app.use("/api", gmailController);
app.use("/api", inboxController);

// Middleware de errores (debe ir al final)
app.use(errorHandler);

// Iniciar servidor
// Los endpoints no tienen autenticacion (la bandeja y la API key quedan a su alcance), asi que por
// defecto solo se escucha en esta maquina. HOST=0.0.0.0 lo abre a la red.
app.listen(config.server.port, process.env.HOST || "127.0.0.1", () => {
  console.log(
    `[Laboratorio ATS] Servidor iniciado en http://localhost:${config.server.port}`
  );
  console.log(
    `[Laboratorio ATS] Modelo configurado: ${config.groq.model}`
  );

  // Arrancar polling IMAP si está configurado
  if (config.gmail.imapUser && config.gmail.imapPass) {
    console.log(`[IMAP] Configurado para: ${config.gmail.imapUser}`);
    imapService.startPolling(config, 8000);
  } else {
    console.warn(
      "[IMAP] No configurado. Agregá GMAIL_IMAP_USER y GMAIL_IMAP_PASS al .env para recibir emails reales."
    );
  }
});
