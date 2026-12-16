import { AuthProvider, YesNo } from "../enums/UserRole";

export interface User {
  id: number;
  authUid?: string | null;
  firstName: string;
  lastName?: string | null;
  email: string;
  authProvider?: AuthProvider | null;
  emailVerified?: YesNo | null;
  phone?: string | null;
  countryCode?: string | null;
  profilePicture?: string | null;
  registeredAt?: string | null; // timestamp -> string ISO
  active?: YesNo | null;
  roleId: number;
}
