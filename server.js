const express = require('express');
const fs = require('fs');
const path = require('path');
const db = require('./db'); // Importa a conexão
const app = express();
const PORT = 3000;

app.use(express.json());

// Função auxiliar (mantive igual para converter foto)
const convertImageToBase64 = (filePath) => {
  try {
    const fullPath = path.isAbsolute(filePath) ? filePath : path.join(__dirname, filePath);
    const image = fs.readFileSync(fullPath);
    return `data:image/jpeg;base64,${image.toString('base64')}`;
  } catch (err) {
    return "";
  }
};

// POST - Login
app.post('/login', (req, res) => {
  const { email, senha } = req.body;
  const usuario = db.prepare('SELECT * FROM alunos WHERE email = ? AND senha = ?').get(email, senha);
  
  if (usuario) res.status(200).json(usuario);
  else res.status(404).json({ message: 'Usuário não encontrado ou senha incorreta' });
});

// GET - Lista Alunos
app.get('/alunos', (req, res) => {
  const alunos = db.prepare('SELECT * FROM alunos').all();
  res.status(200).json(alunos);
});

// POST - Adicionar aluno
app.post('/alunos', (req, res) => {
  const { nome_completo, email, senha, curso, foto } = req.body;
  const insert = db.prepare('INSERT INTO alunos (nome_completo, email, senha, curso, foto) VALUES (?, ?, ?, ?, ?)');
  const info = insert.run(nome_completo, email, senha, curso, foto);
  
  res.status(201).json({ message: 'Aluno adicionado', id: info.lastInsertRowid });
});

// PUT - Atualizar aluno
app.put('/alunos/:id', (req, res) => {
  const { id } = req.params;
  const { nome_completo, email, senha, curso, foto } = req.body;
  
  const update = db.prepare('UPDATE alunos SET nome_completo=?, email=?, senha=?, curso=?, foto=? WHERE id=?');
  const result = update.run(nome_completo, email, senha, curso, foto, id);
  
  if (result.changes > 0) res.status(200).json({ message: 'Atualizado com sucesso' });
  else res.status(404).json({ message: 'Aluno não encontrado' });
});

// GET - Disciplinas por curso do aluno
app.get('/disciplinas-usuario/:id', (req, res) => {
  const aluno = db.prepare('SELECT curso FROM alunos WHERE id = ?').get(req.params.id);
  
  if (aluno) {
    const curso = db.prepare('SELECT disciplinas FROM cursos WHERE nome_curso = ?').get(aluno.curso);
    if (curso) res.status(200).json(JSON.parse(curso.disciplinas));
    else res.status(404).json({ message: 'Curso não encontrado' });
  } else {
    res.status(404).json({ message: 'Aluno não encontrado' });
  }
});

// GET - Ranking Top 10 do curso
app.get('/ranking-top10/:id', (req, res) => {
  const aluno = db.prepare('SELECT curso FROM alunos WHERE id = ?').get(req.params.id);
  
  if (aluno) {
    // Busca ranking dos alunos do mesmo curso
    const ranking = db.prepare(`
      SELECT r.*, a.foto FROM ranking r
      JOIN alunos a ON r.aluno = a.nome_completo
      WHERE a.curso = ?
      ORDER BY r.pontos DESC LIMIT 10
    `).all(aluno.curso);

    // Converte fotos
    ranking.forEach(item => {
      item.foto = convertImageToBase64(item.foto);
    });

    res.status(200).json(ranking);
  } else {
    res.status(404).json({ message: 'Aluno não encontrado' });
  }
});

app.listen(PORT, () => console.log(`Servidor rodando em http://localhost:${PORT}`));