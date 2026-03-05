const { createClient } = require('@libsql/client');

// Importante: No seu ambiente (Render), defina essas variáveis!
const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

// Essa função precisa ser chamada no início do app para garantir as tabelas
async function initDb() {
  await db.batch([
    `CREATE TABLE IF NOT EXISTS alunos (id INTEGER PRIMARY KEY AUTOINCREMENT, nome_completo TEXT, email TEXT UNIQUE, senha TEXT, curso TEXT, foto TEXT)`,
    `CREATE TABLE IF NOT EXISTS cursos (id INTEGER PRIMARY KEY AUTOINCREMENT, nome_curso TEXT UNIQUE, disciplinas TEXT)`,
    `CREATE TABLE IF NOT EXISTS ranking (id INTEGER PRIMARY KEY AUTOINCREMENT, aluno TEXT, pontos INTEGER)`
  ], 'write');
}

initDb().catch(console.error);

module.exports = db;