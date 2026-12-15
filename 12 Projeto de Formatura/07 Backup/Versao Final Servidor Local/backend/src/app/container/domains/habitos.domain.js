import { criarHabitosRepositorio } from "#features/habitos/repositories/habitos.repository.js";
import { criarHabitosService } from "#features/habitos/services/habitos.service.js";
import { criarHabitosController } from "#features/habitos/controllers/habitos.controller.js";

export function registrarHabitosDomain({ pool, notificacoesPublisher }) {
  const habitosRepositorio = criarHabitosRepositorio({ pool });
  const habitosService = criarHabitosService({
    habitosRepositorio,
    notificacoesPublisher,
  });
  const habitosController = criarHabitosController({ habitosService });

  return {
    habitosRepositorio,
    habitosService,
    habitosController,
  };
}
