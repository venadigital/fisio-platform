import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException
} from "@nestjs/common";
import { Request } from "express";
import jwt from "jsonwebtoken";
import { RoleKey } from "@fisio/shared";

interface JwtPayload {
  sub: string;
  clinicId: string;
  roles: RoleKey[];
  email: string;
}

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const authHeader = request.headers.authorization;
    if (!authHeader) {
      throw new UnauthorizedException("Missing authorization header");
    }

    const [, token] = authHeader.split(" ");
    if (!token) {
      throw new UnauthorizedException("Invalid authorization header");
    }

    try {
      const secret = process.env.JWT_SECRET || "dev_secret";
      const payload = jwt.verify(token, secret) as JwtPayload;
      request.user = {
        id: payload.sub,
        clinicId: payload.clinicId,
        roles: payload.roles,
        email: payload.email
      };
      return true;
    } catch (error) {
      throw new UnauthorizedException("Invalid token");
    }
  }
}
