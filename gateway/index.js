const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const axios = require('axios');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();

// Segurança básica
app.use(helmet());

// CORS restrito por variável de ambiente (valores separados por vírgula), padrão para localhost Vite
const allowedOrigins = process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : ['http://localhost:5173', 'http://localhost:3000'];
app.use(cors({
  origin: function(origin, callback) {
    // permitir chamadas sem origin (ex: curl, server-to-server)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1) {
      return callback(null, true);
    }
    return callback(new Error('CORS not allowed'), false);
  }
}));

app.use(express.json());

// Rate limiter para endpoint REST para evitar abuso
const apiLimiter = rateLimit({ windowMs: 60 * 1000, max: parseInt(process.env.RATE_LIMIT_MAX || '60', 10) });
app.use('/send', apiLimiter);

// Basic logging middleware (early)
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`);
  next();
});

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: allowedOrigins } });

// Autenticação simples via API key (opcional)
const GATEWAY_API_KEY = process.env.GATEWAY_API_KEY || null;

// Socket.IO middleware para checar apiKey
io.use((socket, next) => {
  try {
    const key = (socket.handshake && socket.handshake.auth && socket.handshake.auth.apiKey) || socket.handshake.headers['x-api-key'];
    if (GATEWAY_API_KEY && key !== GATEWAY_API_KEY) {
      return next(new Error('Unauthorized'));
    }
    return next();
  } catch (e) {
    return next();
  }
});

const PORT = process.env.PORT || 3001;
const SERIAL_PATH = process.env.SERIAL_PATH || 'COM3';
const SERIAL_BAUD = parseInt(process.env.SERIAL_BAUD || '115200', 10);

let port;
try {
  port = new SerialPort({ path: SERIAL_PATH, baudRate: SERIAL_BAUD });
  const parser = port.pipe(new ReadlineParser({ delimiter: '\n' }));

  parser.on('data', (line) => {
    line = line.toString().trim();
    try {
      const payload = JSON.parse(line);
      io.emit('arduino:data', payload);
      // Se PHP_API_URL estiver configurada, enviar leitura ao backend PHP
      const phpApiUrl = process.env.PHP_API_URL;
      if (phpApiUrl) {
        (async () => {
          try {
            // POST para endpoint do PHP esperando a ação salvar_umidade
            const headers = {};
            if (process.env.PHP_API_KEY) headers['X-API-KEY'] = process.env.PHP_API_KEY;
            await axios.post(`${phpApiUrl}?acao=salvar_umidade`, payload, { timeout: 5000, headers });
          } catch (err) {
            console.warn('Falha ao enviar leitura ao PHP:', err && err.message ? err.message : err);
          }
        })();
      }
    } catch (err) {
      io.emit('arduino:raw', line);
    }
  });

  port.on('error', (err) => {
    console.error('Serial error:', err.message);
  });

} catch (err) {
  console.error('Failed to open serial port:', err && err.message ? err.message : err);
  console.warn('Gateway will continue without serial connection. Set SERIAL_PATH and re-run to enable serial.');
}

io.on('connection', (socket) => {
  console.log('client connected', socket.id);

  socket.on('command', (cmd) => {
    if (port && port.writable) {
      const out = typeof cmd === 'string' ? cmd : JSON.stringify(cmd);
      port.write(out + '\n', (err) => {
        if (err) console.error('Write error:', err.message);
      });
    }
  });

  socket.on('disconnect', () => console.log('client disconnected', socket.id));
});

// HEALTH endpoint
app.get('/health', (req, res) => {
  res.json({ ok: true, serialOpen: !!(port && port.isOpen) });
});

// Middleware de API key para /send
app.use('/send', (req, res, next) => {
  const key = req.headers['x-api-key'] || req.query.api_key;
  if (GATEWAY_API_KEY && key !== GATEWAY_API_KEY) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }
  next();
});

app.post('/send', (req, res) => {
  const cmd = req.body;
  if (!port || !port.writable) return res.status(500).json({ ok: false, error: 'Serial port not open' });
  const out = JSON.stringify(cmd);
  port.write(out + '\n', (err) => {
    if (err) return res.status(500).json({ ok: false, error: err.message });
    res.json({ ok: true });
  });
});

// Basic logging middleware

// Error handling middleware (final)
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err && err.stack ? err.stack : err);
  if (!res.headersSent) res.status(500).json({ ok: false, error: 'Internal server error' });
});

// Graceful shutdown handlers
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err && err.stack ? err.stack : err);
  process.exit(1);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down...');
  try { if (port && port.close) port.close(); } catch(e) {}
  try { server.close(() => process.exit(0)); } catch(e) { process.exit(0); }
});

server.listen(PORT, () => console.log(`Gateway running on :${PORT}, serial ${SERIAL_PATH}@${SERIAL_BAUD}`));
