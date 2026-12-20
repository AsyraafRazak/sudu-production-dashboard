const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');
const env = require('../config/env');

let sqlPromise = null;

function getSqlModule() {
  if (!sqlPromise) {
    sqlPromise = initSqlJs();
  }
  return sqlPromise;
}

class SqliteDatabase {
  constructor(db, filePath) {
    this.db = db;
    this.filePath = filePath;
    this.isMemory = !filePath || filePath === ':memory:';
  }

  initializeSchema() {
    this.db.run(`
      CREATE TABLE IF NOT EXISTS production_orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_code TEXT UNIQUE NOT NULL,
        product_name TEXT NOT NULL,
        quantity INTEGER NOT NULL CHECK (quantity > 0),
        status TEXT NOT NULL CHECK (status IN ('Pending', 'In Progress', 'Completed')) DEFAULT 'Pending',
        due_date TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_orders_status ON production_orders(status);
      CREATE INDEX IF NOT EXISTS idx_orders_due_date ON production_orders(due_date);
      CREATE INDEX IF NOT EXISTS idx_orders_status_due_date ON production_orders(status, due_date);
    `);
    this.persist();
  }

  all(sql, params = []) {
    const stmt = this.db.prepare(sql);
    try {
      stmt.bind(params);
      const rows = [];
      while (stmt.step()) {
        rows.push(stmt.getAsObject());
      }
      return rows;
    } finally {
      stmt.free();
    }
  }

  get(sql, params = []) {
    const rows = this.all(sql, params);
    return rows.length > 0 ? rows[0] : null;
  }

  run(sql, params = [], { skipPersist = false } = {}) {
    const stmt = this.db.prepare(sql);
    try {
      stmt.run(params);
    } finally {
      stmt.free();
    }
    const changes = this.db.getRowsModified();
    const lastIdRow = this.get('SELECT last_insert_rowid() AS id');
    if (!skipPersist) {
      this.persist();
    }
    return {
      changes,
      lastInsertRowid: lastIdRow ? Number(lastIdRow.id) : null,
    };
  }

  persist() {
    if (this.isMemory) return;
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const data = this.db.export();
    fs.writeFileSync(this.filePath, Buffer.from(data));
  }

  close() {
    this.persist();
    this.db.close();
  }
}

async function createDatabase(dbPath = env.dbPath) {
  const SQL = await getSqlModule();
  const isMemory = !dbPath || dbPath === ':memory:';

  let rawDb;
  if (!isMemory && fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    rawDb = new SQL.Database(fileBuffer);
  } else {
    rawDb = new SQL.Database();
  }

  const database = new SqliteDatabase(rawDb, dbPath);
  database.initializeSchema();
  return database;
}

module.exports = {
  createDatabase,
  SqliteDatabase,
};
