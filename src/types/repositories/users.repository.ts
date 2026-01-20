import type { User } from "@/types/entities/user.entity";

export interface UsersRepository {
  getById(id: number): Promise<User>;
  getByEmail(email: string): Promise<User | null>;
  upsert(user: Partial<User> & Pick<User, "id">): Promise<User>;
  getByAuthUid(authUid: string): Promise<User | null>;
}
