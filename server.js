require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');
const db = require('./db'); // Importa o cliente Turso
const app = express();
const PORT = 3000;
app.use(express.json());

const convertImageToBase64 = (filePath) => {
  try {
    const fullPath = path.isAbsolute(filePath) ? filePath : path.join(__dirname, filePath);
    const image = fs.readFileSync(fullPath);
    return `data:image/jpeg;base64,${image.toString('base64')}`;
  } catch (err) {
    return "";
  }
};

// POST - Login (Adicionado async/await)
app.post('/login', async (req, res) => {
  try {
    const { email, senha } = req.body;
    const rs = await db.execute({
      sql: 'SELECT * FROM alunos WHERE email = ? AND senha = ?',
      args: [email, senha]
    });
    
    if (rs.rows.length > 0) res.status(200).json(rs.rows[0]);
    else res.status(404).json({ message: 'Usuário não encontrado ou senha incorreta' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET - Lista Alunos
app.get('/alunos', async (req, res) => {
  try {
    const rs = await db.execute('SELECT * FROM alunos');
    res.status(200).json(rs.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST - Adicionar aluno
app.post('/alunos', async (req, res) => {
  try {
    const { nome_completo, email, senha, curso, foto } = req.body;
    const rs = await db.execute({
      sql: 'INSERT INTO alunos (nome_completo, email, senha, curso, foto) VALUES (?, ?, ?, ?, ?)',
      args: [nome_completo, email, senha, curso, foto]
    });
    res.status(201).json({ message: 'Aluno adicionado', id: rs.lastInsertRowid });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT - Atualizar aluno
app.put('/alunos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nome_completo, email, senha, curso, foto } = req.body;
    const rs = await db.execute({
      sql: 'UPDATE alunos SET nome_completo=?, email=?, senha=?, curso=?, foto=? WHERE id=?',
      args: [nome_completo, email, senha, curso, foto, id]
    });
    
    if (rs.rowsAffected > 0) res.status(200).json({ message: 'Atualizado com sucesso' });
    else res.status(404).json({ message: 'Aluno não encontrado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET - Disciplinas por curso
app.get('/disciplinas-usuario/:id', async (req, res) => {
  try {
    const rsAluno = await db.execute({ sql: 'SELECT curso FROM alunos WHERE id = ?', args: [req.params.id] });
    
    if (rsAluno.rows.length > 0) {
      const cursoNome = rsAluno.rows[0].curso;
      const rsCurso = await db.execute({ sql: 'SELECT disciplinas FROM cursos WHERE nome_curso = ?', args: [cursoNome] });
      
      if (rsCurso.rows.length > 0) res.status(200).json(JSON.parse(rsCurso.rows[0].disciplinas));
      else res.status(404).json({ message: 'Curso não encontrado' });
    } else {
      res.status(404).json({ message: 'Aluno não encontrado' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET - Ranking Top 10
app.get('/ranking-top10/:id', async (req, res) => {
  try {
    const rsAluno = await db.execute({ sql: 'SELECT curso FROM alunos WHERE id = ?', args: [req.params.id] });
    
    if (rsAluno.rows.length > 0) {
      const curso = rsAluno.rows[0].curso;
      const rsRanking = await db.execute({
        sql: `SELECT r.*, a.foto FROM ranking r
              JOIN alunos a ON r.aluno = a.nome_completo
              WHERE a.curso = ?
              ORDER BY r.pontos DESC LIMIT 10`,
        args: [curso]
      });

      const ranking = rsRanking.rows;
      ranking.forEach(item => { item.foto = convertImageToBase64(item.foto); });

      res.status(200).json(ranking);
    } else {
      res.status(404).json({ message: 'Aluno não encontrado' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => console.log(`Servidor rodando em http://localhost:${PORT}`));