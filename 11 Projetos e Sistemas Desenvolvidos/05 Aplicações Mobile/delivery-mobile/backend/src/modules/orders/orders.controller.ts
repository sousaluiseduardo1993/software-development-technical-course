import type { Request, Response } from "express";
import { OrdersService } from "./orders.service";

export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  create = async (request: Request, response: Response): Promise<Response> => {
    const data = await this.ordersService.createOrder(request.user?.id ?? null, request.body);
    return response.status(201).json({ data });
  };

  list = async (request: Request, response: Response): Promise<Response> => {
    const data = await this.ordersService.listOrders(request.user!.id);
    return response.status(200).json({ data });
  };

  details = async (request: Request, response: Response): Promise<Response> => {
    const data = await this.ordersService.getOrderDetails(
      request.user!.id,
      Number(request.params.id)
    );
    return response.status(200).json({ data });
  };
}
