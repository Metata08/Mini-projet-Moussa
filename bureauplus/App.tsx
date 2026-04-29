
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProductsPage from './pages/ProductsPage';
import SalesPage from './pages/SalesPage';
import NewSalePage from './pages/NewSalePage';
import ClientsPage from './pages/ClientsPage';
import ReportsPage from './pages/ReportsPage';
import UsersPage from './pages/UsersPage'; // Admin only
import { ROUTE_PATHS } from './constants';
import { UserRole } from './types';


const AppRoutes: React.FC = () => {
  const { currentUser } = useAuth();

  return (
    <Routes>
      <Route path={ROUTE_PATHS.LOGIN} element={<LoginPage />} />
      
      {/* Routes requiring authentication */}
      <Route 
        path={ROUTE_PATHS.DASHBOARD} 
        element={
          <ProtectedRoute>
            <Layout><DashboardPage /></Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path={ROUTE_PATHS.PRODUCTS} 
        element={
          <ProtectedRoute> {/* All authenticated users can view products, admin can edit */}
            <Layout><ProductsPage /></Layout>
          </ProtectedRoute>
        } 
      />
       <Route 
        path={ROUTE_PATHS.SALES} 
        element={
          <ProtectedRoute>
            <Layout><SalesPage /></Layout>
          </ProtectedRoute>
        } 
      />
       <Route 
        path={ROUTE_PATHS.NEW_SALE} 
        element={
          <ProtectedRoute>
            <Layout><NewSalePage /></Layout>
          </ProtectedRoute>
        } 
      />
       <Route 
        path={ROUTE_PATHS.CLIENTS} 
        element={
          <ProtectedRoute>
            <Layout><ClientsPage /></Layout>
          </ProtectedRoute>
        } 
      />
       <Route 
        path={ROUTE_PATHS.REPORTS} 
        element={
          <ProtectedRoute>
            <Layout><ReportsPage /></Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path={ROUTE_PATHS.USERS} 
        element={
          <ProtectedRoute allowedRoles={[UserRole.ADMINISTRATEUR]}>
            <Layout><UsersPage /></Layout>
          </ProtectedRoute>
        } 
      />

      {/* Fallback route - redirect to login if not authenticated, else to dashboard */}
      <Route 
        path="*" 
        element={<Navigate to={currentUser ? ROUTE_PATHS.DASHBOARD : ROUTE_PATHS.LOGIN} replace />} 
      />
    </Routes>
  );
};


const App: React.FC = () => {
  return (
    <AuthProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AuthProvider>
  );
};

export default App;
