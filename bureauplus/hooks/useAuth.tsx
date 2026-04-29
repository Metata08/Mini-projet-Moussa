import React, { createContext, useContext, useState, useEffect, ReactNode, ReactElement } from 'react';
import { User, AuthenticatedUser, UserRole } from '../types';
import { getUsers } from '../services/dataService'; // To fetch users for login
import { useLocalStorage } from './useLocalStorage';

interface AuthContextType {
  currentUser: AuthenticatedUser | null;
  login: (username: string, password_plaintext: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
  isAdmin: boolean;
  isVendor: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }): ReactElement => {
  const [currentUser, setCurrentUser] = useLocalStorage<AuthenticatedUser | null>('currentUser', null);
  const [isLoading, setIsLoading] = useState<boolean>(true); // Initially true to check localStorage

  useEffect(() => {
    // This effect runs once on mount to check if a user is already stored in localStorage
    // useLocalStorage hook handles initial loading from localStorage, so this might be redundant
    // or could be used for additional validation if needed (e.g., token expiry if using tokens)
    setIsLoading(false); 
  }, []);

  const login = async (username: string, password_plaintext: string): Promise<boolean> => {
    setIsLoading(true);
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500)); 

    const users = getUsers(); // In real app, this would be an API call
    const user = users.find(u => u.username === username && u.passwordHash === password_plaintext); // Plain text compare for demo

    if (user) {
      const { passwordHash, ...authenticatedUserData } = user;
      setCurrentUser(authenticatedUserData);
      setIsLoading(false);
      return true;
    } else {
      setCurrentUser(null);
      setIsLoading(false);
      return false;
    }
  };

  const logout = () => {
    setCurrentUser(null);
    // Optionally, clear other related localStorage items or redirect
  };
  
  const isAdmin = currentUser?.role === UserRole.ADMINISTRATEUR;
  const isVendor = currentUser?.role === UserRole.VENDEUR || isAdmin; // Admin is also a vendor

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, isLoading, isAdmin, isVendor }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};