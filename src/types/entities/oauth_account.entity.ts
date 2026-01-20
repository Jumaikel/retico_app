export interface OAuthAccount {
  id: number;
  externalId: string;
  email: string;
  firstName: string;
  lastName?: string | null;
  profilePicture?: string | null;
  linkedAt?: string | null;
  userId?: number | null;
  providerId: number;
}
