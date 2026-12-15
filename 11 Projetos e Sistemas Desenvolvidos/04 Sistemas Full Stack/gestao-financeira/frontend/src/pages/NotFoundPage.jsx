import { Box, Button, Card, CardContent, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <Box minHeight="100vh" display="flex" justifyContent="center" alignItems="center" p={3}>
      <Card sx={{ maxWidth: 480, width: "100%", textAlign: "center", borderRadius: 3 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
            404
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Pagina nao encontrada.
          </Typography>
          <Button variant="contained" component={RouterLink} to="/">
            Voltar para inicio
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
}
