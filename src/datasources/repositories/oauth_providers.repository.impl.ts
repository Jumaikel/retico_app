import type { OAuthProvidersRepository } from "@/types/repositories/oauth_providers.repository";
import type { OAuthProvider } from "@/types/entities/oauth_provider.entity";
import { OAuthProvidersDatasource } from "@/datasources/supabase/oauth_providers.datasource";

export class OAuthProvidersRepositoryImpl implements OAuthProvidersRepository {
  getAll(): Promise<OAuthProvider[]> {
    return OAuthProvidersDatasource.getAll();
  }

  getById(id: number): Promise<OAuthProvider> {
    return OAuthProvidersDatasource.getById(id);
  }

  getByName(name: string): Promise<OAuthProvider | null> {
    return OAuthProvidersDatasource.getByName(name);
  }
}
