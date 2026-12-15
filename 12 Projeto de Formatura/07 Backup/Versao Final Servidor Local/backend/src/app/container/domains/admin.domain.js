import { criarAdminRepositorio } from "#features/admin/repositories/admin.repository.js";
import { criarAdminService } from "#features/admin/services/admin.service.js";
import { criarAdminController } from "#features/admin/controllers/admin.controller.js";

export function registrarAdminDomain({ pool, autenticacaoService }) {
  const adminRepositorio = criarAdminRepositorio({ pool });
  const adminService = criarAdminService({ adminRepositorio, autenticacaoService });
  const adminController = criarAdminController({ adminService });

  return {
    adminRepositorio,
    adminService,
    adminController,
  };
}
