import Database from "better-sqlite3";

const db = new Database("data.db");

// Create tables if not exist
db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  lesson TEXT NOT NULL,
  score REAL NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
`);

export default db;
