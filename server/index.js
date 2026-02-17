const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/prestamos', async (req, res) => {
  try {
    const prestamos = await db.listarPrestamos();
    res.json(prestamos);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/resumen', async (req, res) => {
  try {
    const data = await db.resumen();
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/prestamos', async (req, res) => {
  try {
    const { quien_presta, quien_recibe, monto, token, concepto } = req.body;
    if (!quien_presta || !quien_recibe || monto == null) {
      return res.status(400).json({ error: 'Faltan quien_presta, quien_recibe o monto' });
    }
    if (!['rals', 'dav'].includes(quien_presta) || !['rals', 'dav'].includes(quien_recibe)) {
      return res.status(400).json({ error: 'quien_presta y quien_recibe deben ser "rals" o "dav"' });
    }
    if (quien_presta === quien_recibe) {
      return res.status(400).json({ error: 'No puede prestarse a sí mismo' });
    }
    const prestamo = await db.crearPrestamo({ quien_presta, quien_recibe, monto, token, concepto });
    res.status(201).json(prestamo);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.patch('/api/prestamos/:id/pagar', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    await db.marcarPagado(id);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete('/api/prestamos/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    await db.eliminarPrestamo(id);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

db.init().then(() => {
  app.listen(PORT, () => {
    console.log(`Servidor en http://localhost:${PORT}`);
    if (process.env.TURSO_DATABASE_URL) console.log('Base de datos: Turso (persistente)');
    else console.log('Base de datos: SQLite local');
  });
}).catch((err) => {
  console.error('Error al iniciar la base de datos:', err);
  process.exit(1);
});
