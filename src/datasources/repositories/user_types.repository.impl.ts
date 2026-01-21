import type { UserTypesRepository } from "@/types/repositories/user_types.repository";
import type { UserType } from "@/types/entities/user_type.entity";
import { UserTypesDatasource } from "@/datasources/supabase/user_types.datasource";

export class UserTypesRepositoryImpl implements UserTypesRepository {
  getAll(): Promise<UserType[]> {
    return UserTypesDatasource.getAll();
  }

  getById(id: number): Promise<UserType> {
    return UserTypesDatasource.getById(id);
  }

  getByName(name: string): Promise<UserType | null> {
    return UserTypesDatasource.getByName(name);
  }
}
