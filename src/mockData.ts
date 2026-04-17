import { Medicine, Sale, Supplier, User } from './types';

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Dr. Bismark', username: 'admin', role: 'admin', isActive: true, lastLogin: '2024-03-17T08:00:00Z' },
  { id: 'u2', name: 'John Doe', username: 'sales1', role: 'salesperson', isActive: true, lastLogin: '2024-03-17T09:00:00Z' },
  { id: 'u3', name: 'Jane Smith', username: 'sales2', role: 'salesperson', isActive: false },
];

export const MOCK_MEDICINES: Medicine[] = [
  {
    id: '1',
    name: 'Amoxicillin 500mg',
    category: 'Antibiotics',
    retailPrice: 15.00,
    wholesalePrice: 12.00,
    minWholesaleQty: 50,
    stock: 150,
    minStock: 50,
    expiryDate: '2025-12-01',
    supplier: 'Global Pharma',
    batchNumber: 'AMX-001',
    addedAt: '2026-04-17T08:00:00Z'
  },
  {
    id: '2',
    name: 'Paracetamol 500mg',
    category: 'Analgesics',
    retailPrice: 5.50,
    wholesalePrice: 4.00,
    minWholesaleQty: 100,
    stock: 500,
    minStock: 100,
    expiryDate: '2026-06-15',
    supplier: 'HealthCare Inc',
    batchNumber: 'PRC-202',
    addedAt: '2026-04-17T09:00:00Z'
  },
  {
    id: '3',
    name: 'Lisinopril 10mg',
    category: 'Antihypertensives',
    retailPrice: 28.00,
    wholesalePrice: 22.00,
    minWholesaleQty: 20,
    stock: 30,
    minStock: 40,
    expiryDate: '2024-11-20',
    supplier: 'Global Pharma',
    batchNumber: 'LIS-099',
    addedAt: '2026-03-15T10:30:00Z'
  },
  {
    id: '4',
    name: 'Metformin 850mg',
    category: 'Antidiabetics',
    retailPrice: 22.00,
    wholesalePrice: 18.00,
    minWholesaleQty: 30,
    stock: 200,
    minStock: 50,
    expiryDate: '2025-08-10',
    supplier: 'MediLife',
    batchNumber: 'MET-441',
    addedAt: '2026-01-10T14:20:00Z'
  },
  {
    id: '5',
    name: 'Atorvastatin 20mg',
    category: 'Statins',
    retailPrice: 42.00,
    wholesalePrice: 35.00,
    minWholesaleQty: 15,
    stock: 80,
    minStock: 30,
    expiryDate: '2025-03-22',
    supplier: 'HealthCare Inc',
    batchNumber: 'ATR-112',
    addedAt: '2025-11-05T11:00:00Z'
  }
];

export const MOCK_SALES: Sale[] = [
  { id: 's1', medicineId: '1', medicineName: 'Amoxicillin 500mg', quantity: 2, pricePerUnit: 15.00, totalPrice: 30.00, date: '2024-03-15T10:30:00Z', salespersonId: 'u2', type: 'retail' },
  { id: 's2', medicineId: '2', medicineName: 'Paracetamol 500mg', quantity: 5, pricePerUnit: 5.50, totalPrice: 27.50, date: '2024-03-15T11:45:00Z', salespersonId: 'u2', type: 'retail' },
  { id: 's3', medicineId: '4', medicineName: 'Metformin 850mg', quantity: 50, pricePerUnit: 18.00, totalPrice: 900.00, date: '2024-03-16T09:15:00Z', salespersonId: 'u1', type: 'wholesale' },
];

export const MOCK_SUPPLIERS: Supplier[] = [
  { id: 'sup1', name: 'Global Pharma', contact: '+1 234 567 890', email: 'sales@globalpharma.com', category: 'Wholesale' },
  { id: 'sup2', name: 'HealthCare Inc', contact: '+1 987 654 321', email: 'info@healthcare.com', category: 'Manufacturer' },
  { id: 'sup3', name: 'MediLife', contact: '+1 555 012 345', email: 'orders@medilife.com', category: 'Distributor' }
];
