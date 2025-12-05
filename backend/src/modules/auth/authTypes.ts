// src/modules/auth/authTypes.ts

export interface AuthUserDTO {
  id: string;
  email: string | null;
  username: string | null;
  displayName: string | null;
  isGuest: boolean;
}

export interface AuthResponse {
  token: string;
  user: AuthUserDTO;
}
