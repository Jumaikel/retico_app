import type { OAuthAccount } from "@/types/entities/oauth_account.entity";

export interface OAuthAccountsRepository {
  getAll(): Promise<OAuthAccount[]>;
  getById(id: number): Promise<OAuthAccount>;
  getByUserId(userId: number): Promise<OAuthAccount[]>;
  getByProviderAndExternalId(
    providerId: number,
    externalId: string,
  ): Promise<OAuthAccount | null>;
  create(account: Omit<OAuthAccount, "id" | "linkedAt">): Promise<OAuthAccount>;
  update(
    id: number,
    account: Partial<Omit<OAuthAccount, "id" | "linkedAt">>,
  ): Promise<OAuthAccount>;
  delete(id: number): Promise<void>;
}
