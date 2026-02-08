import { Injectable, UnauthorizedException } from "@nestjs/common";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { PrismaService } from "../prisma/prisma.service";
import { RoleKey } from "@fisio/shared";

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService) {}

  private signToken(payload: { sub: string; clinicId: string; roles: RoleKey[]; email: string }) {
    const secret = process.env.JWT_SECRET || "dev_secret";
    return jwt.sign(payload, secret, { expiresIn: "7d" });
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { roles: { include: { role: true } } }
    });

    if (!user) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const roles = user.roles.map((r) => r.role.key as RoleKey);
    const token = this.signToken({
      sub: user.id,
      clinicId: user.clinicId,
      roles,
      email: user.email
    });

    return {
      accessToken: token,
      user: { id: user.id, email: user.email, roles, clinicId: user.clinicId }
    };
  }

  async acceptInvite(token: string, password: string) {
    const user = await this.prisma.user.findFirst({
      where: { inviteToken: token }
    });

    if (!user || (user.inviteExpiresAt && user.inviteExpiresAt < new Date())) {
      throw new UnauthorizedException("Invite token invalid or expired");
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const updated = await this.prisma.user.update({
      where: { id: user.id },
      data: { passwordHash, inviteToken: null, inviteExpiresAt: null }
    });

    const roles = await this.prisma.userRole.findMany({
      where: { userId: updated.id },
      include: { role: true }
    });

    const roleKeys = roles.map((r) => r.role.key as RoleKey);
    const accessToken = this.signToken({
      sub: updated.id,
      clinicId: updated.clinicId,
      roles: roleKeys,
      email: updated.email
    });

    return {
      accessToken,
      user: { id: updated.id, email: updated.email, roles: roleKeys, clinicId: updated.clinicId }
    };
  }
}
