
export enum ProductCategory {
  INFORMATIQUE = 'Informatique',
  SCOLAIRE = 'Fournitures Scolaires',
  PAPETERIE = 'Papeterie',
  AUTRE = 'Autre',
}

export enum UserRole {
  ADMINISTRATEUR = 'Administrateur',
  VENDEUR = 'Vendeur',
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  quantityInStock: number;
  category: ProductCategory;
  lowStockThreshold: number;
}

export interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  purchaseHistory?: Sale[]; // Simplified: array of Sale IDs or Sale objects
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Sale {
  id: string;
  date: string; // ISO string
  items: SaleItem[];
  totalAmount: number;
  clientId?: string; // Optional client ID
  soldByUserId: string;
}

export interface User {
  id: string;
  username: string; // Used for login
  fullName: string;
  role: UserRole;
  passwordHash: string; // In a real app, this would be a hash. Here, plain text for simplicity.
}

export interface AuthenticatedUser extends Omit<User, 'passwordHash'> {
  // Any additional properties for the authenticated user context
}
