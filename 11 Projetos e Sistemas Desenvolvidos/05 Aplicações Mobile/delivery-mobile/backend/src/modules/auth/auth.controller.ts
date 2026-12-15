import type { Request, Response } from "express";
import { AuthService } from "./auth.service";

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = async (request: Request, response: Response): Promise<Response> => {
    const result = await this.authService.register(request.body);
    return response.status(201).json(result);
  };

  login = async (request: Request, response: Response): Promise<Response> => {
    const result = await this.authService.login(request.body);
    return response.status(200).json(result);
  };

  me = async (request: Request, response: Response): Promise<Response> => {
    const result = await this.authService.me(request.user!.id);
    return response.status(200).json({ user: result });
  };
}
