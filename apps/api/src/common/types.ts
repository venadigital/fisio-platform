import { RoleKey } from "@fisio/shared";

export interface RequestUser {
  id: string;
  clinicId: string;
  roles: RoleKey[];
  email: string;
}
