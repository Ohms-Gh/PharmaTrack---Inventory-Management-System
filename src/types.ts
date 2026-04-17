export type UserRole = 'admin' | 'salesperson';

export interface User {
  id: string;
  name: string;
  username: string;
  password?: string;
  role: UserRole;
  isActive: boolean;
  lastLogin?: string;
}

export interface Medicine {
  id: string;
  name: string;
  category: string;
  retailPrice: number;
  wholesalePrice: number;
  minWholesaleQty: number;
  stock: number;
  minStock: number;
  expiryDate: string;
  supplier: string;
  batchNumber: string;
  addedAt: string;
}

export interface Sale {
  id: string;
  medicineId: string;
  medicineName: string;
  quantity: number;
  pricePerUnit: number;
  totalPrice: number;
  date: string;
  salespersonId: string;
  type: 'retail' | 'wholesale';
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  email: string;
  category: string;
}

export interface PharmacySettings {
  name: string;
  address: string;
  phone: string;
  email: string;
  currency: string;
  currencySymbol: string;
  taxRate: number;
  receiptFooter: string;
}

export type View = 'dashboard' | 'inventory' | 'sales' | 'suppliers' | 'reports' | 'users' | 'settings' | 'login';
