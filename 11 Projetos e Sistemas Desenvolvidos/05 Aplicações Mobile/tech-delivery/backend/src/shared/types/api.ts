export type AuthenticatedUser = {
  id: number;
  name: string;
  email: string;
};

export type JwtPayload = {
  sub: string;
};

export type ApiErrorResponse = {
  message: string;
  statusCode: number;
  details?: unknown;
};
