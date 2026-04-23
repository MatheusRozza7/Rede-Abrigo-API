const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const dbPath = path.resolve(__dirname, "database", "redeabrigo.db");

const db = new sqlite3.Database(dbPath, (erro) => {
  if (erro) {
    console.error("Erro ao conectar no banco:", erro.message);
    return;
  }

  console.log("Banco conectado com sucesso.");
});

db.serialize(() => {
  db.run(
    `
    CREATE TABLE IF NOT EXISTS abrigos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      endereco TEXT NOT NULL,
      bairro TEXT NOT NULL,
      cidade TEXT NOT NULL,
      telefone TEXT,
      capacidade_total INTEGER NOT NULL,
      vagas_disponiveis INTEGER NOT NULL,
      aceita_pets INTEGER DEFAULT 0,
      acessibilidade INTEGER DEFAULT 0,
      itens_necessarios TEXT,
      status TEXT DEFAULT 'aberto'
    )
    `,
    (erro) => {
      if (erro) {
        console.error("Erro ao criar tabela abrigos:", erro.message);
        return;
      }

      console.log("Tabela abrigos pronta para uso.");
    },
  );
});

module.exports = db;
