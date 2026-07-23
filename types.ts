export interface CompanyInfo {
  name: string;
  addressLine1: string; // e.g. Lot Les Mandariniers...
  addressLine2: string; // e.g. Division N°01...
  phone: string;
  email: string;
  website: string;
  rc: string;
  nif: string;
  nis: string;
  ai: string;
}

export interface ClientInfo {
  name: string;
  address: string;
  rc: string;
  nif: string;
  nis: string;
  ai: string;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export enum PaymentStatus {
  Paid = 'Payée',
  Unpaid = 'Non Payée',
}

export interface Invoice {
  id: string;
  number: string; // e.g., FC 001/2025
  date: string;
  client: ClientInfo;
  items: LineItem[];
  subtotal: number; // Montant HT
  tvaRate: number; // usually 19
  tvaAmount: number;
  timbre: number;
  total: number; // TTC
  status: PaymentStatus;
  note?: string; // Optional internal note
  showTap?: boolean; // Optional: Show Taxe de Pub 2% on invoice
}

// For Chart Data
export interface MonthlyStats {
  name: string;
  revenue: number;
}

export interface OrganizationSettings {
  id: number;
  name: string;
  website: string;
  address_line1: string;
  address_line2: string;
  phone: string;
  email: string;
  rc: string;
  nif: string;
  nis: string;
  ai: string;
  logo_path: string | null;
  logo_url: string | null;
  bank_name: string;
  bank_account: string;
}

export interface Client {
  id: number;
  name: string;
  address: string;
  rc: string;
  nif: string;
  nis: string;
  ai: string;
}