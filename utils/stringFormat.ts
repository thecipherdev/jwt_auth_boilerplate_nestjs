import { UserResponse } from "@common/interfaces/user_response.interface";
import { User } from "@generated/prisma/browser";

export function formatUser(user: User): UserResponse {
  return {
    id: user.id,
    email: user.email,
    ...(user.name && { name: user.name })
  }
}
