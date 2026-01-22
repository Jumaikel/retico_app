import { AuthProvider, YesNo } from "../enums/UserRole";

export interface User {
  id: number;
  firstName: string;
  lastName?: string | null;
  email: string;
  password?: string | null;
  authProvider?: AuthProvider | null;
  emailVerified?: YesNo | null;
  phone?: string | null;
  countryCode?: string | null;
  profilePicture?: string | null;
  registeredAt?: string | null; // timestamp -> string ISO
  active?: YesNo | null;
  roleId: number;
}
