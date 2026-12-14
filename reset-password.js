require('dotenv').config();
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const [username, newPassword] = process.argv.slice(2);
if (!username || !newPassword) {
  console.error('Uso: node reset-password.js <usuario> <nueva-contraseña>');
  process.exit(1);
}

const dataDir = process.env.DATA_DIR || __dirname;
const dbPath = path.join(dataDir, 'finanzas.db');
if (!fs.existsSync(dbPath)) {
  console.error('No se encontró la base de datos en:', dbPath);
  process.exit(1);
}

const db = new Database(dbPath);
const user = db.prepare('SELECT id, username FROM users WHERE username = ?').get(username);
if (!user) {
  console.error('Usuario no encontrado:', username);
  process.exit(1);
}

const hash = bcrypt.hashSync(newPassword, 10);
const info = db.prepare('UPDATE users SET password = ? WHERE id = ?').run(hash, user.id);
console.log(`Contraseña actualizada para ${user.username} (rows: ${info.changes})`);
