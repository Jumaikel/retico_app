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

  create(user: Omit<Partial<User>, "id">): Promise<User> {
    return UsersDatasource.create(user);
  }

  upsert(user: Partial<User> & Pick<User, "id">): Promise<User> {
    return UsersDatasource.upsert(user);
  }

  update(id: number, user: Partial<User>): Promise<User> {
    return UsersDatasource.update(id, user);
  }
}
