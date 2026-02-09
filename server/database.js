const path = require('path');

const useTurso = !!(process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN);
let client;
let dbSync;

if (useTurso) {
  const { createClient } = require('@libsql/client');
  client = createClient({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN
  });
} else {
  const Database = require('better-sqlite3');
  const dbPath = path.join(__dirname, 'prestamos.db');
  dbSync = new Database(dbPath);
}

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS prestamos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quien_presta TEXT NOT NULL CHECK(quien_presta IN ('rals', 'dav')),
    quien_recibe TEXT NOT NULL CHECK(quien_recibe IN ('rals', 'dav')),
    monto REAL NOT NULL,
    concepto TEXT,
    fecha TEXT NOT NULL DEFAULT (date('now')),
    pagado INTEGER NOT NULL DEFAULT 0,
    creado_en TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_prestamos_fecha ON prestamos(fecha);
  CREATE INDEX IF NOT EXISTS idx_prestamos_quien ON prestamos(quien_presta, quien_recibe);
`;

async function init() {
  if (useTurso) {
    await client.batch([
      { sql: `CREATE TABLE IF NOT EXISTS prestamos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        quien_presta TEXT NOT NULL CHECK(quien_presta IN ('rals', 'dav')),
        quien_recibe TEXT NOT NULL CHECK(quien_recibe IN ('rals', 'dav')),
        monto REAL NOT NULL,
        concepto TEXT,
        fecha TEXT NOT NULL DEFAULT (date('now')),
        pagado INTEGER NOT NULL DEFAULT 0,
        creado_en TEXT NOT NULL DEFAULT (datetime('now'))
      )` },
      { sql: 'CREATE INDEX IF NOT EXISTS idx_prestamos_fecha ON prestamos(fecha)' },
      { sql: 'CREATE INDEX IF NOT EXISTS idx_prestamos_quien ON prestamos(quien_presta, quien_recibe)' }
    ], 'write');
  } else {
    dbSync.exec(SCHEMA);
  }
}

async function listarPrestamos() {
  if (useTurso) {
    const r = await client.execute(`
      SELECT id, quien_presta, quien_recibe, monto, concepto, fecha, pagado, creado_en
      FROM prestamos
      ORDER BY creado_en DESC
    `);
    return r.rows.map(row => ({
      id: row.id,
      quien_presta: row.quien_presta,
      quien_recibe: row.quien_recibe,
      monto: row.monto,
      concepto: row.concepto,
      fecha: row.fecha,
      pagado: row.pagado,
      creado_en: row.creado_en
    }));
  }
  const stmt = dbSync.prepare(`
    SELECT id, quien_presta, quien_recibe, monto, concepto, fecha, pagado, creado_en
    FROM prestamos
    ORDER BY creado_en DESC
  `);
  return stmt.all();
}

async function crearPrestamo({ quien_presta, quien_recibe, monto, concepto }) {
  const m = Number(monto);
  const c = concepto || '';
  const fecha = new Date().toISOString().slice(0, 10);

  if (useTurso) {
    const r = await client.execute({
      sql: `INSERT INTO prestamos (quien_presta, quien_recibe, monto, concepto)
            VALUES (?, ?, ?, ?)`,
      args: [quien_presta, quien_recibe, m, c]
    });
    const id = r.lastInsertRowid != null ? Number(r.lastInsertRowid) : null;
    return { id, quien_presta, quien_recibe, monto: m, concepto: c, fecha, pagado: 0 };
  }
  const stmt = dbSync.prepare(`
    INSERT INTO prestamos (quien_presta, quien_recibe, monto, concepto)
    VALUES (?, ?, ?, ?)
  `);
  const result = stmt.run(quien_presta, quien_recibe, m, c);
  return { id: result.lastInsertRowid, quien_presta, quien_recibe, monto: m, concepto: c, fecha, pagado: 0 };
}

async function marcarPagado(id) {
  if (useTurso) {
    await client.execute({ sql: 'UPDATE prestamos SET pagado = 1 WHERE id = ?', args: [id] });
    return;
  }
  const stmt = dbSync.prepare('UPDATE prestamos SET pagado = 1 WHERE id = ?');
  stmt.run(id);
}

async function eliminarPrestamo(id) {
  if (useTurso) {
    await client.execute({ sql: 'DELETE FROM prestamos WHERE id = ?', args: [id] });
    return;
  }
  const stmt = dbSync.prepare('DELETE FROM prestamos WHERE id = ?');
  stmt.run(id);
}

async function resumen() {
  if (useTurso) {
    const r = await client.execute(`
      SELECT quien_presta, quien_recibe, SUM(monto) as total
      FROM prestamos
      WHERE pagado = 0
      GROUP BY quien_presta, quien_recibe
    `);
    let ralsDebeADav = 0;
    let davDebeARals = 0;
    for (const row of r.rows) {
      if (row.quien_presta === 'dav' && row.quien_recibe === 'rals') ralsDebeADav += row.total;
      if (row.quien_presta === 'rals' && row.quien_recibe === 'dav') davDebeARals += row.total;
    }
    return {
      rals_debe_a_dav: Math.round(ralsDebeADav * 100) / 100,
      dav_debe_a_rals: Math.round(davDebeARals * 100) / 100,
      saldo: Math.round((davDebeARals - ralsDebeADav) * 100) / 100
    };
  }
  const rows = dbSync.prepare(`
    SELECT quien_presta, quien_recibe, SUM(monto) as total
    FROM prestamos
    WHERE pagado = 0
    GROUP BY quien_presta, quien_recibe
  `).all();
  let ralsDebeADav = 0;
  let davDebeARals = 0;
  for (const row of rows) {
    if (row.quien_presta === 'dav' && row.quien_recibe === 'rals') ralsDebeADav += row.total;
    if (row.quien_presta === 'rals' && row.quien_recibe === 'dav') davDebeARals += row.total;
  }
  return {
    rals_debe_a_dav: Math.round(ralsDebeADav * 100) / 100,
    dav_debe_a_rals: Math.round(davDebeARals * 100) / 100,
    saldo: Math.round((davDebeARals - ralsDebeADav) * 100) / 100
  };
}

module.exports = {
  init,
  listarPrestamos,
  crearPrestamo,
  marcarPagado,
  eliminarPrestamo,
  resumen
};
