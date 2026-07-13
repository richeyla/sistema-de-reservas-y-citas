import { createContext } from 'react';

interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: string;
}

export interface AuthContextType {
  usuario: Usuario | null;
  login: (token: string, usuario: Usuario) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);
