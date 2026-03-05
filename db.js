// db.js
const Database = require('better-sqlite3');
const path = require('path');

// Agora sim: usamos a variável dbPath. 
// Se DB_PATH existir (produção), usa ele. Se não, usa o arquivo local.
const dbPath = process.env.DB_PATH || path.join(__dirname, 'escola.sqlite');

const db = new Database(dbPath);

// Cria as tabelas se não existirem
db.exec(`
  CREATE TABLE IF NOT EXISTS alunos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome_completo TEXT,
    email TEXT UNIQUE,
    senha TEXT,
    curso TEXT,
    foto TEXT
  );
  
  CREATE TABLE IF NOT EXISTS cursos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome_curso TEXT UNIQUE,
    disciplinas TEXT 
  );

  CREATE TABLE IF NOT EXISTS ranking (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    aluno TEXT,
    pontos INTEGER
  );
`);

module.exports = db;