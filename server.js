const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const db = require("./database");

const app = express();
const PORT = process.env.PORT || 3000;
const VALID_STATUS = ["aberto", "lotado", "fechado"];
const CORS_ORIGINS = (process.env.CORS_ORIGINS || "http://localhost:5173,http://127.0.0.1:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable("x-powered-by");

app.use(helmet());
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: { erro: "Muitas requisicoes. Tente novamente em alguns minutos." },
  }),
);
app.use(express.json({ limit: "100kb" }));

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || CORS_ORIGINS.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origem nao permitida pelo CORS."));
    },
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type"],
  }),
);

function toBooleanInt(value) {
  return value === true || value === 1 || value === "1" || value === "true" ? 1 : 0;
}

function parseBooleanQuery(value, fieldName) {
  if (value == null) {
    return { ok: true, value: null };
  }

  const normalized = String(value).toLowerCase();

  if (normalized === "1" || normalized === "true") {
    return { ok: true, value: 1 };
  }

  if (normalized === "0" || normalized === "false") {
    return { ok: true, value: 0 };
  }

  return {
    ok: false,
    message: `Parametro ${fieldName} deve ser 1, 0, true ou false.`,
  };
}

function getAbrigoData(body) {
  const capacidade_total = Number(body.capacidade_total);
  const vagas_disponiveis = Number(body.vagas_disponiveis);
  let status = body.status ? String(body.status).toLowerCase() : "aberto";

  // Regra do projeto: sem vagas, status automaticamente lotado.
  if (vagas_disponiveis === 0) {
    status = "lotado";
  }

  return {
    nome: typeof body.nome === "string" ? body.nome.trim() : body.nome,
    endereco: typeof body.endereco === "string" ? body.endereco.trim() : body.endereco,
    bairro: typeof body.bairro === "string" ? body.bairro.trim() : body.bairro,
    cidade: typeof body.cidade === "string" ? body.cidade.trim() : body.cidade,
    telefone: body.telefone || null,
    capacidade_total,
    vagas_disponiveis,
    aceita_pets: toBooleanInt(body.aceita_pets),
    acessibilidade: toBooleanInt(body.acessibilidade),
    itens_necessarios: body.itens_necessarios || null,
    status,
  };
}

function hasRequiredFields(abrigo) {
  return (
    abrigo.nome &&
    abrigo.endereco &&
    abrigo.bairro &&
    abrigo.cidade &&
    abrigo.capacidade_total != null &&
    abrigo.vagas_disponiveis != null
  );
}

function getAbrigoParams(abrigo) {
  return [
    abrigo.nome,
    abrigo.endereco,
    abrigo.bairro,
    abrigo.cidade,
    abrigo.telefone,
    abrigo.capacidade_total,
    abrigo.vagas_disponiveis,
    abrigo.aceita_pets,
    abrigo.acessibilidade,
    abrigo.itens_necessarios,
    abrigo.status,
  ];
}

function validateAbrigo(abrigo) {
  if (!hasRequiredFields(abrigo)) {
    return "Preencha os campos obrigatorios: nome, endereco, bairro, cidade, capacidade_total e vagas_disponiveis.";
  }

  if (!Number.isInteger(abrigo.capacidade_total) || abrigo.capacidade_total < 0) {
    return "capacidade_total deve ser um numero inteiro maior ou igual a 0.";
  }

  if (!Number.isInteger(abrigo.vagas_disponiveis)) {
    return "vagas_disponiveis deve ser um numero inteiro.";
  }

  if (abrigo.vagas_disponiveis < 0) {
    return "vagas_disponiveis nao pode ser negativa.";
  }

  if (abrigo.vagas_disponiveis > abrigo.capacidade_total) {
    return "vagas_disponiveis nao pode ser maior que capacidade_total.";
  }

  if (!VALID_STATUS.includes(abrigo.status)) {
    return "status invalido. Use: aberto, lotado ou fechado.";
  }

  return null;
}

function getNumericIdOrResponse(id, res) {
  const parsedId = Number(id);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    res.status(400).json({ erro: "id invalido. Informe um numero inteiro positivo." });
    return null;
  }

  return parsedId;
}

app.get("/abrigos", (req, res) => {
  const { cidade, bairro, status, aceita_pets, acessibilidade, nome, com_vagas } = req.query;
  const conditions = [];
  const params = [];

  if (cidade) {
    conditions.push("cidade LIKE ?");
    params.push(`%${cidade}%`);
  }

  if (bairro) {
    conditions.push("bairro LIKE ?");
    params.push(`%${bairro}%`);
  }

  if (nome) {
    conditions.push("nome LIKE ?");
    params.push(`%${nome}%`);
  }

  if (status) {
    const statusFormatado = String(status).toLowerCase();

    if (!VALID_STATUS.includes(statusFormatado)) {
      return res.status(400).json({
        erro: "status invalido. Use: aberto, lotado ou fechado.",
      });
    }

    conditions.push("status = ?");
    params.push(statusFormatado);
  }

  const petsFilter = parseBooleanQuery(aceita_pets, "aceita_pets");
  if (!petsFilter.ok) {
    return res.status(400).json({ erro: petsFilter.message });
  }
  if (petsFilter.value !== null) {
    conditions.push("aceita_pets = ?");
    params.push(petsFilter.value);
  }

  const acessibilidadeFilter = parseBooleanQuery(acessibilidade, "acessibilidade");
  if (!acessibilidadeFilter.ok) {
    return res.status(400).json({ erro: acessibilidadeFilter.message });
  }
  if (acessibilidadeFilter.value !== null) {
    conditions.push("acessibilidade = ?");
    params.push(acessibilidadeFilter.value);
  }

  const comVagasFilter = parseBooleanQuery(com_vagas, "com_vagas");
  if (!comVagasFilter.ok) {
    return res.status(400).json({ erro: comVagasFilter.message });
  }
  if (comVagasFilter.value === 1) {
    conditions.push("vagas_disponiveis > 0");
  }

  let sql = "SELECT * FROM abrigos";
  if (conditions.length > 0) {
    sql += ` WHERE ${conditions.join(" AND ")}`;
  }
  sql += " ORDER BY id DESC";

  db.all(sql, params, (erro, rows) => {
    if (erro) {
      return res.status(500).json({ erro: "Erro ao listar abrigos." });
    }

    res.json(rows);
  });
});

app.get("/abrigos/:id", (req, res) => {
  const id = getNumericIdOrResponse(req.params.id, res);
  if (!id) return;
  const sql = "SELECT * FROM abrigos WHERE id = ?";

  db.get(sql, [id], (erro, row) => {
    if (erro) {
      return res.status(500).json({ erro: "Erro ao buscar abrigo." });
    }

    if (!row) {
      return res.status(404).json({ erro: "Abrigo nao encontrado." });
    }

    res.json(row);
  });
});

app.post("/abrigos", (req, res) => {
  const abrigo = getAbrigoData(req.body);
  const validationError = validateAbrigo(abrigo);

  if (validationError) {
    return res.status(400).json({
      erro: validationError,
    });
  }

  const checkSql = `
    SELECT id, status
    FROM abrigos
    WHERE nome = ? AND endereco = ? AND bairro = ? AND cidade = ?
  `;

  const checkParams = [abrigo.nome, abrigo.endereco, abrigo.bairro, abrigo.cidade];

  const sql = `
    INSERT INTO abrigos (
      nome, endereco, bairro, cidade, telefone, capacidade_total,
      vagas_disponiveis, aceita_pets, acessibilidade, itens_necessarios, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.get(checkSql, checkParams, (erro, abrigoExistente) => {
    if (erro) {
      return res.status(500).json({ erro: "Erro ao verificar abrigo duplicado." });
    }

    if (abrigoExistente) {
      return res.status(409).json({
        mensagem: `Abrigo ${abrigo.nome} ja cadastrado.`,
      });
    }

    db.run(sql, getAbrigoParams(abrigo), function (insertErro) {
      if (insertErro) {
        return res.status(500).json({ erro: "Erro ao cadastrar abrigo." });
      }

      res.status(201).json({
        mensagem: `Abrigo ${abrigo.nome} cadastrado com status ${abrigo.status}.`,
        id: this.lastID,
        status: abrigo.status,
      });
    });
  });
});

app.put("/abrigos/:id", (req, res) => {
  const id = getNumericIdOrResponse(req.params.id, res);
  if (!id) return;
  const abrigo = getAbrigoData(req.body);
  const validationError = validateAbrigo(abrigo);

  if (validationError) {
    return res.status(400).json({
      erro: validationError,
    });
  }

  const sql = `
    UPDATE abrigos
    SET nome = ?, endereco = ?, bairro = ?, cidade = ?, telefone = ?,
        capacidade_total = ?, vagas_disponiveis = ?, aceita_pets = ?,
        acessibilidade = ?, itens_necessarios = ?, status = ?
    WHERE id = ?
  `;

  const params = [...getAbrigoParams(abrigo), id];

  db.run(sql, params, function (erro) {
    if (erro) {
      return res.status(500).json({ erro: "Erro ao atualizar abrigo." });
    }

    if (this.changes === 0) {
      return res.status(404).json({ erro: "Abrigo nao encontrado." });
    }

    res.json({
      mensagem: `Abrigo ${abrigo.nome} atualizado com status ${abrigo.status}.`,
      id: Number(id),
      status: abrigo.status,
    });
  });
});

app.delete("/abrigos/:id", (req, res) => {
  const id = getNumericIdOrResponse(req.params.id, res);
  if (!id) return;
  const findSql = "SELECT nome FROM abrigos WHERE id = ?";
  const deleteSql = "DELETE FROM abrigos WHERE id = ?";

  db.get(findSql, [id], (erro, abrigo) => {
    if (erro) {
      return res.status(500).json({ erro: "Erro ao buscar abrigo para exclusao." });
    }

    if (!abrigo) {
      return res.status(404).json({ erro: "Abrigo nao encontrado." });
    }

    db.run(deleteSql, [id], function (deleteErro) {
      if (deleteErro) {
        return res.status(500).json({ erro: "Erro ao remover abrigo." });
      }

      res.json({ mensagem: `Abrigo ${abrigo.nome} removido com sucesso.` });
    });
  });
});

app.use((err, req, res, next) => {
  if (err && err.message === "Origem nao permitida pelo CORS.") {
    return res.status(403).json({ erro: err.message });
  }

  return next(err);
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
