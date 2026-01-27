import type { OAuthAccountsRepository } from "@/types/repositories/oauth_accounts.repository";
import type { OAuthAccount } from "@/types/entities/oauth_account.entity";
import { OAuthAccountsDatasource } from "@/datasources/supabase/oauth_accounts.datasource";

export class OAuthAccountsRepositoryImpl implements OAuthAccountsRepository {
  getAll(): Promise<OAuthAccount[]> {
    return OAuthAccountsDatasource.getAll();
  }

  getById(id: number): Promise<OAuthAccount> {
    return OAuthAccountsDatasource.getById(id);
  }

  getByUserId(userId: number): Promise<OAuthAccount[]> {
    return OAuthAccountsDatasource.getByUserId(userId);
  }

  getByProviderAndExternalId(
    providerId: number,
    externalId: string,
  ): Promise<OAuthAccount | null> {
    return OAuthAccountsDatasource.getByProviderAndExternalId(
      providerId,
      externalId,
    );
  }

  create(
    account: Omit<OAuthAccount, "id" | "linkedAt">,
  ): Promise<OAuthAccount> {
    const accountWithTimestamp = {
      ...account,
      linkedAt: new Date().toISOString(),
    };
    return OAuthAccountsDatasource.create(accountWithTimestamp);
  }

  update(
    id: number,
    account: Partial<Omit<OAuthAccount, "id" | "linkedAt">>,
  ): Promise<OAuthAccount> {
    return OAuthAccountsDatasource.update(id, account);
  }

  delete(id: number): Promise<void> {
    return OAuthAccountsDatasource.delete(id);
  }
}
