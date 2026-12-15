import { useEffect, useState } from "react"
import { Container, Paper, Stack, Typography } from "@mui/material"

import ClienteForm from "../components/ClienteForm"
import ClienteList from "../components/ClienteList"

import { api } from "../services/api"

export default function Clientes() {
  const [clientes, setClientes] = useState([])

  const carregar = async () => {
    try {
      const res = await api.get("/clientes")
      setClientes(res.data)
    } catch (error) {
      console.error("Erro ao carregar clientes:", error)
    }
  }

  useEffect(() => {
    let ativo = true

    api
      .get("/clientes")
      .then((res) => {
        if (ativo) {
          setClientes(res.data)
        }
      })
      .catch((error) => {
        console.error("Erro ao carregar clientes:", error)
      })

    return () => {
      ativo = false
    }
  }, [])

  return (
    <Container maxWidth="md" sx={{ py: { xs: 3, sm: 5 } }}>
      <Paper elevation={3} sx={{ p: { xs: 3, sm: 4 } }}>
        <Stack spacing={3}>
          <Typography component="h1" variant="h4">
            Cadastro de Clientes
          </Typography>

          <ClienteForm reload={carregar} />

          <ClienteList clientes={clientes} reload={carregar} />
        </Stack>
      </Paper>
    </Container>
  )
}
