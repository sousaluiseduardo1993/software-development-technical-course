import { Button, Card, CardActions, CardContent, Stack, Typography } from "@mui/material"
import { api } from "../services/api"

export default function ClienteList({ clientes, reload }) {
  const remover = async (id) => {
    try {
      await api.delete(`/clientes/${id}`)
      await reload()
    } catch (error) {
      console.error("Erro ao remover cliente:", error)
    }
  }

  return (
    <Stack spacing={2}>
      {clientes.map((c) => (
        <Card key={c.id} variant="outlined">
          <CardContent>
            <Stack spacing={0.5}>
              <Typography variant="h6">{c.nome}</Typography>
              <Typography color="text.secondary">{c.email}</Typography>
              <Typography color="text.secondary">{c.telefone}</Typography>
              <Typography color="text.secondary">{c.empresa}</Typography>
            </Stack>
          </CardContent>

          <CardActions sx={{ px: 2, pb: 2, pt: 0 }}>
            <Button variant="outlined" color="error" onClick={() => remover(c.id)}>
              Remover
            </Button>
          </CardActions>
        </Card>
      ))}
    </Stack>
  )
}
