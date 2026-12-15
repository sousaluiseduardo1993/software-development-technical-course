import cors from "cors"
import dotenv from "dotenv"
import express from "express"

import clientesRoutes from "./routes/clientes.js"

dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())

app.use("/clientes", clientesRoutes)

app.listen(process.env.PORT, () => {
  console.log(`API rodando na porta ${process.env.PORT}`)
})
