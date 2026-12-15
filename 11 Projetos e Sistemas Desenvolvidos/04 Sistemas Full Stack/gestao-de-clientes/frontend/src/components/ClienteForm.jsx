import { useState } from "react"
import { Button, Stack, TextField } from "@mui/material"
import { api } from "../services/api"

export default function ClienteForm({ reload }) {
  const [nome, setNome] = useState("")
  const [email, setEmail] = useState("")
  const [telefone, setTelefone] = useState("")
  const [empresa, setEmpresa] = useState("")
  const [salvando, setSalvando] = useState(false)

  const salvar = async (e) => {
    e.preventDefault()

    const novoCliente = {
      nome: nome.trim(),
      email: email.trim(),
      telefone: telefone.trim(),
      empresa: empresa.trim(),
    }

    if (Object.values(novoCliente).some((campo) => campo === "")) {
      return
    }

    setSalvando(true)

    try {
      await api.post("/clientes", novoCliente)

      setNome("")
      setEmail("")
      setTelefone("")
      setEmpresa("")

      await reload()
    } catch (error) {
      console.error("Erro ao salvar cliente:", error)
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Stack component="form" onSubmit={salvar} spacing={2}>
      <TextField
        required
        label="Nome"
        placeholder="Nome"
        value={nome}
        onChange={(e) => setNome(e.target.value)}
      />

      <TextField
        required
        label="Email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <TextField
        required
        label="Telefone"
        placeholder="Telefone"
        value={telefone}
        onChange={(e) => setTelefone(e.target.value)}
      />

      <TextField
        required
        label="Empresa"
        placeholder="Empresa"
        value={empresa}
        onChange={(e) => setEmpresa(e.target.value)}
      />

      <Button type="submit" variant="contained" disabled={salvando}>
        Salvar
      </Button>
    </Stack>
  )
}
