import db from "../config/db.js"

function responderErro(res, context, err) {
  console.error(`${context}:`, err)
  return res.status(500).json({ message: "Erro interno no servidor" })
}

function textoValido(valor) {
  return typeof valor === "string" && valor.trim() !== ""
}

export const listarClientes = (req, res) => {
  db.query("SELECT * FROM clientes", (err, result) => {
    if (err) {
      return responderErro(res, "Falha ao listar clientes", err)
    }

    return res.json(result)
  })
}

export const criarCliente = (req, res) => {
  const nome = req.body?.nome?.trim()
  const email = req.body?.email?.trim()
  const telefone = req.body?.telefone?.trim()
  const empresa = req.body?.empresa?.trim()

  if (![nome, email, telefone, empresa].every(textoValido)) {
    return res.status(400).json({
      message: "nome, email, telefone e empresa sao obrigatorios",
    })
  }

  db.query(
    "INSERT INTO clientes (nome,email,telefone,empresa) VALUES (?,?,?,?)",
    [nome, email, telefone, empresa],
    (err, result) => {
      if (err) {
        return responderErro(res, "Falha ao criar cliente", err)
      }

      return res.json({ id: result.insertId })
    }
  )
}

export const deletarCliente = (req, res) => {
  const { id } = req.params

  db.query("DELETE FROM clientes WHERE id=?", [id], (err, result) => {
    if (err) {
      return responderErro(res, "Falha ao deletar cliente", err)
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "cliente nao encontrado" })
    }

    return res.json({ message: "removido" })
  })
}
