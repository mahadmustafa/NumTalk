export interface User {
  id: number;
  username: string;
  password: string;
  created_at: string;
}

export interface Calculation {
  id: number;
  user_id: number;
  parent_id: number | null;
  starting_number: number | null;
  operation: string | null;
  operand: number | null;
  result: number;
  created_at: string;
  username?: string;
}

export interface CreateCalculationRequest {
  parentId: number | null;
  startingNumber?: number;
  operation?: string;
  operand?: number;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: number;
    username: string;
  };
}