export interface Payment {
  idPago: number;
  idDefensa: number;
  monto?: number | null;
  estado?: string | null;
  fechaPago?: string | null;
}
