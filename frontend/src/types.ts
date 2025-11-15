export interface User {
  id: number;
  username: string;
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
  username: string;
  children?: Calculation[];
}

export interface AuthResponse {
  token: string;
  user: User;
}