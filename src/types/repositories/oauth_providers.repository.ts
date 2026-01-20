import type { OAuthProvider } from "@/types/entities/oauth_provider.entity";

export interface OAuthProvidersRepository {
  getAll(): Promise<OAuthProvider[]>;
  getById(id: number): Promise<OAuthProvider>;
  getByName(name: string): Promise<OAuthProvider | null>;
}
