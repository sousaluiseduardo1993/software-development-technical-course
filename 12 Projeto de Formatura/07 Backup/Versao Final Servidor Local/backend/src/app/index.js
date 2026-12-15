import { criarContainer } from "#app/container/index.js";
import { criarServidor } from "#app/server.js";
import { validarAmbiente } from "#app/config/env.js";

validarAmbiente();

const container = criarContainer();
const app = criarServidor(container);

export default app;
