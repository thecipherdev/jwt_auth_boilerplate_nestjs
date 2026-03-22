export interface RegisterUser {
  email: string;
  password: string;
  name?: string;
}

export type LoginUser = Omit<RegisterUser, 'name'>;
