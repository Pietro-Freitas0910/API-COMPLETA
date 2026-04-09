const express = require('express');
const app = express();
const db = require('./database');

const PORT = 3000;

app.use(express.json());

// Função de validação
function validarLivro(livro) {
    const erros = [];

    if (!livro.titulo || livro.titulo.trim() === '') {
        erros.push('Título é obrigatório');
    }

    if (!livro.autor || livro.autor.trim() === '') {
        erros.push('Autor é obrigatório');
    }

    if (livro.ano === undefined || livro.ano === null) {
        erros.push('Ano é obrigatório');
    } else if (typeof livro.ano !== 'number' || livro.ano <= 0) {
        erros.push('Ano deve ser um número maior que zero');
    }

    if (!livro.genero || livro.genero.trim() === '') {
        erros.push('Gênero é obrigatório');
    }

    if (livro.nota === undefined || livro.nota === null) {
        erros.push('Nota é obrigatória');
    } else if (typeof livro.nota !== 'number') {
        erros.push('Nota deve ser um número');
    } else if (livro.nota < 0 || livro.nota > 10) {
        erros.push('Nota deve estar entre 0 e 10');
    }

    return erros;
}

// Endpoint raiz
app.get('/', (req, res) => {
    res.json({
        mensagem: 'API de Livros com SQLite funcionando!'
    });
});

// GET /api/livros - listar todos com filtros, ordenação e paginação
app.get('/api/livros', (req, res) => {
    try {
        const { genero, ordem, direcao, pagina = 1, limite = 10 } = req.query;

        let query = 'SELECT * FROM livros';
        const params = [];
        const where = [];

        if (genero) {
            where.push('LOWER(genero) = LOWER(?)');
            params.push(genero);
        }

        if (where.length > 0) {
            query += ' WHERE ' + where.join(' AND ');
        }

        if (ordem === 'titulo' || ordem === 'nota' || ordem === 'ano') {
            query += ` ORDER BY ${ordem} ${direcao === 'desc' ? 'DESC' : 'ASC'}`;
        } else {
            query += ' ORDER BY id ASC';
        }

        const paginaNum = parseInt(pagina);
        const limiteNum = parseInt(limite);
        const offset = (paginaNum - 1) * limiteNum;

        const countQuery = `
            SELECT COUNT(*) as total
            FROM livros
            ${where.length > 0 ? 'WHERE ' + where.join(' AND ') : ''}
        `;

        const total = db.prepare(countQuery).get(...params).total;

        query += ' LIMIT ? OFFSET ?';
        params.push(limiteNum, offset);

        const livros = db.prepare(query).all(...params);

        res.status(200).json({
            dados: livros,
            paginacao: {
                pagina_atual: paginaNum,
                itens_por_pagina: limiteNum,
                total_itens: total,
                total_paginas: Math.ceil(total / limiteNum)
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            erro: 'Erro ao buscar livros'
        });
    }
});

// GET /api/livros/:id - buscar por ID
app.get('/api/livros/:id', (req, res) => {
    try {
        const id = parseInt(req.params.id);

        const livro = db.prepare('SELECT * FROM livros WHERE id = ?').get(id);

        if (!livro) {
            return res.status(404).json({
                erro: 'Livro não encontrado'
            });
        }

        res.status(200).json(livro);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            erro: 'Erro ao buscar livro'
        });
    }
});

// POST /api/livros - criar novo livro
app.post('/api/livros', (req, res) => {
    try {
        const { titulo, autor, ano, genero, nota } = req.body;

        const novoLivro = { titulo, autor, ano, genero, nota };
        const erros = validarLivro(novoLivro);

        if (erros.length > 0) {
            return res.status(400).json({
                erros: erros
            });
        }

        const stmt = db.prepare(`
            INSERT INTO livros (titulo, autor, ano, genero, nota)
            VALUES (?, ?, ?, ?, ?)
        `);

        const info = stmt.run(titulo, autor, ano, genero, nota);

        const livroCriado = db.prepare('SELECT * FROM livros WHERE id = ?').get(info.lastInsertRowid);

        res.status(201).json({
            mensagem: 'Livro criado com sucesso',
            livro: livroCriado
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            erro: 'Erro ao criar livro'
        });
    }
});

// PUT /api/livros/:id - atualizar livro completo
app.put('/api/livros/:id', (req, res) => {
    try {
        const id = parseInt(req.params.id);

        const livroExiste = db.prepare('SELECT * FROM livros WHERE id = ?').get(id);

        if (!livroExiste) {
            return res.status(404).json({
                erro: 'Livro não encontrado'
            });
        }

        const { titulo, autor, ano, genero, nota } = req.body;

        const livroAtualizado = { titulo, autor, ano, genero, nota };
        const erros = validarLivro(livroAtualizado);

        if (erros.length > 0) {
            return res.status(400).json({
                erros: erros
            });
        }

        db.prepare(`
            UPDATE livros
            SET titulo = ?, autor = ?, ano = ?, genero = ?, nota = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `).run(titulo, autor, ano, genero, nota, id);

        const livro = db.prepare('SELECT * FROM livros WHERE id = ?').get(id);

        res.status(200).json({
            mensagem: 'Livro atualizado com sucesso',
            livro: livro
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            erro: 'Erro ao atualizar livro'
        });
    }
});

// DELETE /api/livros/:id - remover livro
app.delete('/api/livros/:id', (req, res) => {
    try {
        const id = parseInt(req.params.id);

        const livroExiste = db.prepare('SELECT * FROM livros WHERE id = ?').get(id);

        if (!livroExiste) {
            return res.status(404).json({
                erro: 'Livro não encontrado'
            });
        }

        db.prepare('DELETE FROM livros WHERE id = ?').run(id);

        res.status(204).send();
    } catch (error) {
        console.error(error);
        res.status(500).json({
            erro: 'Erro ao deletar livro'
        });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});