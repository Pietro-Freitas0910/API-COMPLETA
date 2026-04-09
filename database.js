const Database = require('better-sqlite3');

// Cria ou abre o banco
const db = new Database('livros.db');

// Cria a tabela livros
db.exec(`
    CREATE TABLE IF NOT EXISTS livros (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        titulo TEXT NOT NULL,
        autor TEXT NOT NULL,
        ano INTEGER NOT NULL,
        genero TEXT NOT NULL,
        nota REAL NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

// Verifica se já existem registros
const total = db.prepare('SELECT COUNT(*) as total FROM livros').get();

// Insere 20 livros iniciais se a tabela estiver vazia
if (total.total === 0) {
    const insert = db.prepare(`
        INSERT INTO livros (titulo, autor, ano, genero, nota)
        VALUES (?, ?, ?, ?, ?)
    `);

    const livrosIniciais = [
        ['Dom Casmurro', 'Machado de Assis', 1899, 'Romance', 9.2],
        ['O Hobbit', 'J.R.R. Tolkien', 1937, 'Fantasia', 9.5],
        ['1984', 'George Orwell', 1949, 'Ficcao', 9.4],
        ['A Revolucao dos Bichos', 'George Orwell', 1945, 'Ficcao', 9.0],
        ['Harry Potter e a Pedra Filosofal', 'J.K. Rowling', 1997, 'Fantasia', 9.3],
        ['O Pequeno Principe', 'Antoine de Saint-Exupery', 1943, 'Infantil', 9.1],
        ['Percy Jackson e o Ladrao de Raios', 'Rick Riordan', 2005, 'Fantasia', 8.8],
        ['Capitaes da Areia', 'Jorge Amado', 1937, 'Romance', 8.9],
        ['Senhora', 'Jose de Alencar', 1875, 'Romance', 8.5],
        ['It: A Coisa', 'Stephen King', 1986, 'Terror', 8.7],
        ['Neuromancer', 'William Gibson', 1984, 'Ficcao', 8.9],
        ['Dracula', 'Bram Stoker', 1897, 'Terror', 8.6],
        ['A Metamorfose', 'Franz Kafka', 1915, 'Ficcao', 8.8],
        ['Coraline', 'Neil Gaiman', 2002, 'Fantasia', 8.7],
        ['Memorias Postumas de Bras Cubas', 'Machado de Assis', 1881, 'Romance', 9.1],
        ['O Codigo Da Vinci', 'Dan Brown', 2003, 'Suspense', 8.4],
        ['Jogos Vorazes', 'Suzanne Collins', 2008, 'Ficcao', 8.6],
        ['A Menina que Roubava Livros', 'Markus Zusak', 2005, 'Drama', 9.0],
        ['Orgulho e Preconceito', 'Jane Austen', 1813, 'Romance', 9.3],
        ['O Iluminado', 'Stephen King', 1977, 'Terror', 8.8]
    ];

    const insertMany = db.transaction((livros) => {
        for (const livro of livros) {
            insert.run(...livro);
        }
    });

    insertMany(livrosIniciais);
}

module.exports = db;