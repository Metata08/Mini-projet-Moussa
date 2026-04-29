
import React, { useState, useEffect, useMemo } from 'react';
import { Sale, User, Product } from '../types';
import * as DataService from '../services/dataService';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS, CURRENCY_SYMBOL } from '../constants';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';

const SalesPage: React.FC = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedSaleId, setExpandedSaleId] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    setSales(DataService.getSales().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())); // Sort by most recent
    setUsers(DataService.getUsers());
    setProducts(DataService.getProducts()); // Needed for product names in expanded view potentially
    setIsLoading(false);
  }, []);

  const getUserFullName = (userId: string): string => {
    const user = users.find(u => u.id === userId);
    return user ? user.fullName : 'Inconnu';
  };
  
  // Note: Client name display would require fetching clients if client name stored on sale object
  // or fetching clients and matching by clientId. For now, shows Client ID if present.

  const filteredSales = useMemo(() => {
    if (!searchTerm) return sales;
    return sales.filter(sale =>
      sale.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      new Date(sale.date).toLocaleDateString('fr-FR').includes(searchTerm) ||
      getUserFullName(sale.soldByUserId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      (sale.clientId && sale.clientId.toLowerCase().includes(searchTerm.toLowerCase())) ||
      sale.totalAmount.toString().includes(searchTerm)
    );
  }, [sales, searchTerm, users]);

  const toggleExpandSale = (saleId: string) => {
    setExpandedSaleId(expandedSaleId === saleId ? null : saleId);
  };

  if (isLoading) return <div className="text-center p-8">Chargement de l'historique des ventes...</div>;

  return (
    <div className="container mx-auto p-4">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h1 className="text-3xl font-bold text-gray-800">Historique des Ventes</h1>
        <Link to={ROUTE_PATHS.NEW_SALE}>
          <Button variant="primary">Nouvelle Vente</Button>
        </Link>
      </div>

      <Input 
        placeholder="Rechercher des ventes (ID, date, vendeur, client ID, montant)..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        containerClassName="mb-6"
      />

      <div className="bg-white shadow-xl rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID Vente</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vendeur</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client ID</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Montant Total</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Détails</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredSales.length > 0 ? filteredSales.map((sale) => (
                <React.Fragment key={sale.id}>
                  <tr className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{sale.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(sale.date).toLocaleString('fr-FR')}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{getUserFullName(sale.soldByUserId)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{sale.clientId || 'N/A'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-right font-semibold">{sale.totalAmount.toFixed(0)} {CURRENCY_SYMBOL}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <Button size="sm" variant="secondary" onClick={() => toggleExpandSale(sale.id)}>
                        {expandedSaleId === sale.id ? 'Cacher' : 'Voir'}
                      </Button>
                    </td>
                  </tr>
                  {expandedSaleId === sale.id && (
                    <tr className="bg-gray-100">
                      <td colSpan={6} className="px-6 py-4">
                        <div className="p-4 bg-white rounded shadow">
                          <h4 className="text-md font-semibold mb-2 text-indigo-700">Détails de la Vente #{sale.id}</h4>
                          <ul className="space-y-1 text-sm">
                            {sale.items.map(item => (
                              <li key={item.productId} className="flex justify-between border-b py-1">
                                <span>{item.productName} (ID: {item.productId})</span>
                                <span>{item.quantity} x {item.unitPrice.toFixed(0)} {CURRENCY_SYMBOL} = {item.totalPrice.toFixed(0)} {CURRENCY_SYMBOL}</span>
                              </li>
                            ))}
                          </ul>
                          <p className="mt-2 font-semibold text-right">Total: {sale.totalAmount.toFixed(0)} {CURRENCY_SYMBOL}</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              )) : (
                 <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-sm text-gray-500">
                    Aucune vente trouvée.
                     {sales.length === 0 && searchTerm === '' && (
                      <Link to={ROUTE_PATHS.NEW_SALE} className="text-indigo-600 hover:text-indigo-800 font-semibold">
                        Enregistrer votre première vente
                      </Link>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SalesPage;