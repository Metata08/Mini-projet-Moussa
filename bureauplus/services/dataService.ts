
// This file would typically interact with a backend API.
// For this demo, it uses localStorage.
// Note: This is a simplified service. In a real app, error handling,
// and more complex data interactions would be needed.

import { Product, Client, Sale, User, SaleItem } from '../types';
import { INITIAL_PRODUCTS, INITIAL_CLIENTS, INITIAL_SALES, INITIAL_USERS } from '../constants';

const getLocalStorageItem = <T,>(key: string, defaultValue: T): T => {
  const storedValue = localStorage.getItem(key);
  if (storedValue) {
    try {
      return JSON.parse(storedValue) as T;
    } catch (e) {
      console.error(`Error parsing ${key} from localStorage`, e);
      return defaultValue;
    }
  }
  return defaultValue;
};

const setLocalStorageItem = <T,>(key: string, value: T): void => {
  localStorage.setItem(key, JSON.stringify(value));
};

// Initialize localStorage if empty
if (!localStorage.getItem('products')) {
  setLocalStorageItem<Product[]>('products', INITIAL_PRODUCTS);
}
if (!localStorage.getItem('clients')) {
  setLocalStorageItem<Client[]>('clients', INITIAL_CLIENTS);
}
if (!localStorage.getItem('sales')) {
  setLocalStorageItem<Sale[]>('sales', INITIAL_SALES);
}
if (!localStorage.getItem('users')) {
  setLocalStorageItem<User[]>('users', INITIAL_USERS);
}


// --- Product Management ---
export const getProducts = (): Product[] => getLocalStorageItem<Product[]>('products', []);
export const getProductById = (id: string): Product | undefined => getProducts().find(p => p.id === id);
export const addProduct = (product: Omit<Product, 'id'>): Product => {
  const products = getProducts();
  const newProduct: Product = { ...product, id: `prod-${Date.now()}` };
  setLocalStorageItem<Product[]>('products', [...products, newProduct]);
  return newProduct;
};
export const updateProduct = (updatedProduct: Product): Product | undefined => {
  let products = getProducts();
  const index = products.findIndex(p => p.id === updatedProduct.id);
  if (index !== -1) {
    products[index] = updatedProduct;
    setLocalStorageItem<Product[]>('products', products);
    return updatedProduct;
  }
  return undefined;
};
export const deleteProduct = (productId: string): boolean => {
  let products = getProducts();
  const initialLength = products.length;
  products = products.filter(p => p.id !== productId);
  if (products.length < initialLength) {
    setLocalStorageItem<Product[]>('products', products);
    return true;
  }
  return false;
};

// --- Client Management ---
export const getClients = (): Client[] => getLocalStorageItem<Client[]>('clients', []);
export const getClientById = (id: string): Client | undefined => getClients().find(c => c.id === id);
export const addClient = (client: Omit<Client, 'id' | 'purchaseHistory'>): Client => {
  const clients = getClients();
  const newClient: Client = { ...client, id: `client-${Date.now()}`, purchaseHistory: [] };
  setLocalStorageItem<Client[]>('clients', [...clients, newClient]);
  return newClient;
};
export const updateClient = (updatedClient: Client): Client | undefined => {
  let clients = getClients();
  const index = clients.findIndex(c => c.id === updatedClient.id);
  if (index !== -1) {
    clients[index] = updatedClient;
    setLocalStorageItem<Client[]>('clients', clients);
    return updatedClient;
  }
  return undefined;
};
export const deleteClient = (clientId: string): boolean => {
  let clients = getClients();
  const initialLength = clients.length;
  clients = clients.filter(c => c.id !== clientId);
   if (clients.length < initialLength) {
    setLocalStorageItem<Client[]>('clients', clients);
    return true;
  }
  return false;
};


// --- Sale Management ---
export const getSales = (): Sale[] => getLocalStorageItem<Sale[]>('sales', []);

export const recordSale = (saleData: Omit<Sale, 'id' | 'date' | 'totalAmount'> & { items: SaleItem[] }, soldByUserId: string): Sale | null => {
  const products = getProducts();
  let totalAmount = 0;
  const updatedProducts: Product[] = [...products]; // Create a mutable copy

  // Validate stock and calculate total
  for (const item of saleData.items) {
    const productIndex = updatedProducts.findIndex(p => p.id === item.productId);
    if (productIndex === -1) {
      console.error(`Product with ID ${item.productId} not found.`);
      return null; // Or throw error
    }
    const product = updatedProducts[productIndex];
    if (product.quantityInStock < item.quantity) {
      console.error(`Not enough stock for product ${product.name}. Requested: ${item.quantity}, Available: ${product.quantityInStock}`);
      // alert(`Not enough stock for ${product.name}`);
      return null; // Or throw error
    }
    updatedProducts[productIndex] = { ...product, quantityInStock: product.quantityInStock - item.quantity };
    totalAmount += item.totalPrice;
  }

  // If all stock checks pass, update products in localStorage
  setLocalStorageItem<Product[]>('products', updatedProducts);

  const newSale: Sale = {
    ...saleData,
    id: `sale-${Date.now()}`,
    date: new Date().toISOString(),
    totalAmount: totalAmount,
    soldByUserId: soldByUserId,
  };

  const sales = getSales();
  setLocalStorageItem<Sale[]>('sales', [...sales, newSale]);

  // If client is associated, update client's purchase history (simplified)
  if (newSale.clientId) {
    const clients = getClients();
    const clientIndex = clients.findIndex(c => c.id === newSale.clientId);
    if (clientIndex !== -1) {
      const client = clients[clientIndex];
      client.purchaseHistory = [...(client.purchaseHistory || []), newSale];
      clients[clientIndex] = client;
      setLocalStorageItem<Client[]>('clients', clients);
    }
  }
  
  return newSale;
};


// --- User Management (Simplified for Admin) ---
export const getUsers = (): User[] => getLocalStorageItem<User[]>('users', []);
export const getUserById = (id: string): User | undefined => getUsers().find(u => u.id === id);

export const addUser = (user: Omit<User, 'id'>): User => {
  const users = getUsers();
  // In a real app, hash the password before saving
  const newUser: User = { ...user, id: `user-${Date.now()}` };
  setLocalStorageItem<User[]>('users', [...users, newUser]);
  return newUser;
};

export const updateUser = (updatedUser: User): User | undefined => {
  let users = getUsers();
  const index = users.findIndex(u => u.id === updatedUser.id);
  if (index !== -1) {
    // Ensure password isn't accidentally cleared if not provided for update
    // Or handle password change specifically
    users[index] = { ...users[index], ...updatedUser };
    setLocalStorageItem<User[]>('users', users);
    return users[index];
  }
  return undefined;
};

export const deleteUser = (userId: string): boolean => {
  let users = getUsers();
  const initialLength = users.length;
  users = users.filter(u => u.id !== userId);
  if (users.length < initialLength) {
    setLocalStorageItem<User[]>('users', users);
    return true;
  }
  return false;
};
