
import { Product, User, ProductCategory, UserRole, Client, Sale } from './types';

export const APP_NAME = "Papeterie Moussa";
export const CURRENCY_SYMBOL = "FCFA";

export const ROUTE_PATHS = {
  LOGIN: '/login',
  DASHBOARD: '/',
  PRODUCTS: '/products',
  SALES: '/sales',
  NEW_SALE: '/sales/new',
  CLIENTS: '/clients',
  REPORTS: '/reports',
  USERS: '/users', // Admin only
};

// Initial Data (for localStorage simulation)
export const INITIAL_USERS: User[] = [
  {
    id: 'user-admin-001',
    username: 'admin',
    fullName: 'Admin User',
    role: UserRole.ADMINISTRATEUR,
    passwordHash: 'admin123', // Plain text for demo
  },
  {
    id: 'user-vendor-001',
    username: 'vendor',
    fullName: 'Vendor User',
    role: UserRole.VENDEUR,
    passwordHash: 'vendor123', // Plain text for demo
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-001',
    name: 'Laptop Pro 15"',
    description: 'High-performance laptop for professionals.',
    price: 785000, // Adjusted price for FCFA
    quantityInStock: 15,
    category: ProductCategory.INFORMATIQUE,
    lowStockThreshold: 5,
  },
  {
    id: 'prod-002',
    name: 'Wireless Mouse',
    description: 'Ergonomic wireless mouse.',
    price: 16500, // Adjusted price for FCFA
    quantityInStock: 50,
    category: ProductCategory.INFORMATIQUE,
    lowStockThreshold: 10,
  },
  {
    id: 'prod-003',
    name: 'Backpack "Scholar"',
    description: 'Durable backpack for students.',
    price: 29500, // Adjusted price for FCFA
    quantityInStock: 30,
    category: ProductCategory.SCOLAIRE,
    lowStockThreshold: 8,
  },
  {
    id: 'prod-004',
    name: 'Notebook A4 (Pack of 5)',
    description: 'Lined A4 notebooks.',
    price: 6500, // Adjusted price for FCFA
    quantityInStock: 100,
    category: ProductCategory.PAPETERIE,
    lowStockThreshold: 20,
  },
  {
    id: 'prod-005',
    name: 'Premium Pen Set',
    description: 'Set of 3 premium ballpoint pens.',
    price: 9800, // Adjusted price for FCFA
    quantityInStock: 75,
    category: ProductCategory.PAPETERIE,
    lowStockThreshold: 15,
  },
];

export const INITIAL_CLIENTS: Client[] = [
    {
        id: 'client-001',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        phone: '555-1234',
        purchaseHistory: [],
    },
    {
        id: 'client-002',
        firstName: 'Alice',
        lastName: 'Smith',
        email: 'alice.smith@example.com',
        phone: '555-5678',
        purchaseHistory: [],
    }
];

export const INITIAL_SALES: Sale[] = []; // Start with no sales history