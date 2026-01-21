import type { UsersRepository } from "@/types/repositories/users.repository";
import type { User } from "@/types/entities/user.entity";
import { UsersDatasource } from "@/datasources/supabase/users.datasource";

export class UsersRepositoryImpl implements UsersRepository {
  getById(id: number): Promise<User> {
    return UsersDatasource.getById(id);
  }

  getByEmail(email: string): Promise<User | null> {
    return UsersDatasource.getByEmail(email);
  }

  upsert(user: Partial<User> & Pick<User, "id">): Promise<User> {
    return UsersDatasource.upsert(user);
  }

  getByAuthUid(authUid: string): Promise<User | null> {
    return UsersDatasource.getByAuthUid(authUid);
  }
}
