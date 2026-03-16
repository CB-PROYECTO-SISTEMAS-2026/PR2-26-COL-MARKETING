export type UserRole = 1 | 2;

export interface User {
  idUsuario: number;
  rol: UserRole;
  nombre: string;
  apellido: string;
  correo: string;
  telefono?: string | null;
  activo: boolean;
  fechaCreacion: string;
}
