import type { UserType } from "@/types/entities/user_type.entity";

export interface UserTypesRepository {
  getAll(): Promise<UserType[]>;
  getById(id: number): Promise<UserType>;
  getByName(name: string): Promise<UserType | null>;
}
