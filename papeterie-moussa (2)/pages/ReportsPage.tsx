import React, { useState, useEffect, useMemo } from 'react';
import { Product, Sale, Client, ProductCategory, User } from '../types';
import * as DataService from '../services/dataService';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { CURRENCY_SYMBOL } from '../constants';
import { Button } from '../components/common/Button';
import { useAuth } from '../hooks/useAuth'; // Added useAuth

const ReportCard: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className }) => (
  <div className={`bg-white p-6 rounded-xl shadow-lg ${className}`}>
    <h2 className="text-xl font-semibold text-gray-700 mb-4">{title}</h2>
    {children}
  </div>
);

// Printer Icon Component
const PrinterIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a8.956 8.956 0 01-2.256-1.754M3.75 12a8.957 8.957 0 016.173-8.401m0 0A8.957 8.957 0 0121 12a8.957 8.957 0 01-1.176 4.13m0 0A8.956 8.956 0 0118 18.75a8.957 8.957 0 01-6.172 2.645m0 0A8.957 8.957 0 016.172 18.75a8.957 8.957 0 01-2.423-4.501M12 15.75a3 3 0 100-6 3 3 0 000 6z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 7.5V18a2.25 2.25 0 002.25 2.25h1.5A2.25 2.25 0 0022.5 18V7.5A2.25 2.25 0 0020.25 5.25h-1.5A2.25 2.25 0 0016.5 7.5z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 10.5H7.5m13.5 0v3M7.5 10.5v3m0-3H3V15h4.5v-1.5m0 0V9" />
  </svg>
);


const ReportsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [users, setUsers] = useState<User[]>([]); // Added users state
  const [isLoading, setIsLoading] = useState(true);
  const { isAdmin } = useAuth(); // Get isAdmin status

  useEffect(() => {
    setIsLoading(true);
    setProducts(DataService.getProducts());
    setSales(DataService.getSales().sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime())); // Sort sales by date for trend chart
    setUsers(DataService.getUsers()); // Fetch users
    setIsLoading(false);
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const totalRevenue = useMemo(() => sales.reduce((sum, sale) => sum + sale.totalAmount, 0), [sales]);
  const totalSalesCount = sales.length;
  const averageSaleValue = totalSalesCount > 0 ? totalRevenue / totalSalesCount : 0;

  const salesByProductRevenue = useMemo(() => {
    const productSales: Record<string, { name: string, quantity: number, revenue: number }> = {};
    sales.forEach(sale => {
      sale.items.forEach(item => {
        if (!productSales[item.productId]) {
          const product = products.find(p => p.id === item.productId);
          productSales[item.productId] = { name: product?.name || 'Produit Inconnu', quantity: 0, revenue: 0 };
        }
        productSales[item.productId].quantity += item.quantity;
        productSales[item.productId].revenue += item.totalPrice;
      });
    });
    return Object.values(productSales).sort((a,b) => b.revenue - a.revenue); // Sort by revenue
  }, [sales, products]);

  const salesByCategory = useMemo(() => {
    const categorySales: Record<ProductCategory, number> = Object.values(ProductCategory).reduce((acc, cat) => ({...acc, [cat]: 0}), {} as Record<ProductCategory, number>);
    sales.forEach(sale => {
      sale.items.forEach(item => {
        const product = products.find(p => p.id === item.productId);
        if (product) {
          categorySales[product.category] = (categorySales[product.category] || 0) + item.totalPrice;
        }
      });
    });
    return Object.entries(categorySales).map(([name, value]) => ({ name, value })).filter(item => item.value > 0);
  }, [sales, products]);

  const lowStockProducts = useMemo(() => products.filter(p => p.quantityInStock <= p.lowStockThreshold), [products]);

  const salesTrendChartData = useMemo(() => {
    const data: { date: string; revenue: number }[] = [];
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 29); // 30 days including today
    startDate.setHours(0,0,0,0);

    const salesByDailyDate: Record<string, number> = {};
    sales.forEach(sale => {
        const saleDate = new Date(sale.date);
        if (saleDate >= startDate && saleDate <= endDate) {
            const dateKey = saleDate.toISOString().split('T')[0];
            salesByDailyDate[dateKey] = (salesByDailyDate[dateKey] || 0) + sale.totalAmount;
        }
    });
    
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
        const dateKey = d.toISOString().split('T')[0];
        const displayDate = d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
        data.push({
            date: displayDate,
            revenue: salesByDailyDate[dateKey] || 0,
        });
    }
    return data;
  }, [sales]);

  const topProductsByQuantity = useMemo(() => {
    const productQuantities: Record<string, { name: string, quantity: number }> = {};
    sales.forEach(sale => {
      sale.items.forEach(item => {
        const product = products.find(p => p.id === item.productId);
        const productName = product?.name || 'Produit Inconnu';
        if (!productQuantities[item.productId]) {
          productQuantities[item.productId] = { name: productName, quantity: 0 };
        }
        productQuantities[item.productId].quantity += item.quantity;
      });
    });
    return Object.values(productQuantities)
        .sort((a,b) => b.quantity - a.quantity)
        .slice(0, 10); 
  }, [sales, products]);

  const bestSellingProductsByRevenue = useMemo(() => {
    if (sales.length === 0) return [];
    const productPerformance = salesByProductRevenue; // Already calculated and sorted by revenue
    if (productPerformance.length === 0) return [];
    
    const maxRevenue = productPerformance[0].revenue;
    return productPerformance.filter(p => p.revenue === maxRevenue);
  }, [sales, salesByProductRevenue]);

  const topPerformingSellersByRevenue = useMemo(() => {
    if (sales.length === 0 || users.length === 0) return [];

    const sellerPerformance: Record<string, { userId: string, name: string, revenue: number, salesCount: number }> = {};
    
    sales.forEach(sale => {
      if (!sellerPerformance[sale.soldByUserId]) {
        const user = users.find(u => u.id === sale.soldByUserId);
        sellerPerformance[sale.soldByUserId] = { 
          userId: sale.soldByUserId,
          name: user?.fullName || 'Vendeur Inconnu', 
          revenue: 0, 
          salesCount: 0 
        };
      }
      sellerPerformance[sale.soldByUserId].revenue += sale.totalAmount;
      sellerPerformance[sale.soldByUserId].salesCount += 1;
    });

    const performanceArray = Object.values(sellerPerformance).sort((a, b) => b.revenue - a.revenue);
    if (performanceArray.length === 0) return [];

    const maxRevenue = performanceArray[0].revenue;
    return performanceArray.filter(s => s.revenue === maxRevenue);
  }, [sales, users]);


  const PIE_COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#A4DE6C', '#D0ED57', '#FFC658'];

  if (isLoading) return <div className="text-center p-8">Chargement des rapports...</div>;

  return (
    <div className="container mx-auto p-4 space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-3">
        <h1 className="text-3xl font-bold text-gray-800">Rapports</h1>
        <Button onClick={handlePrint} variant="secondary">
            <PrinterIcon className="h-5 w-5 mr-2 inline-block" />
            Imprimer la Page
        </Button>
      </div>
      

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-green-500 text-white p-6 rounded-xl shadow-lg text-center">
          <h3 className="text-lg font-semibold">Chiffre d'Affaires Total</h3>
          <p className="text-4xl font-bold">{totalRevenue.toFixed(0)} {CURRENCY_SYMBOL}</p>
        </div>
        <div className="bg-blue-500 text-white p-6 rounded-xl shadow-lg text-center">
          <h3 className="text-lg font-semibold">Nombre Total de Ventes</h3>
          <p className="text-4xl font-bold">{totalSalesCount}</p>
        </div>
        <div className="bg-indigo-500 text-white p-6 rounded-xl shadow-lg text-center">
          <h3 className="text-lg font-semibold">Valeur Moyenne par Vente</h3>
          <p className="text-4xl font-bold">{averageSaleValue.toFixed(0)} {CURRENCY_SYMBOL}</p>
        </div>
      </div>

      {isAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ReportCard title="Produit(s) Phare(s) (par Chiffre d'Affaires)">
            {bestSellingProductsByRevenue.length > 0 ? (
              <ul className="space-y-2">
                {bestSellingProductsByRevenue.map(product => (
                  <li key={product.name} className="p-3 bg-gray-50 rounded-md shadow-sm">
                    <p className="font-semibold text-indigo-700">{product.name}</p>
                    <p>Chiffre d'affaires: <span className="font-bold">{product.revenue.toFixed(0)} {CURRENCY_SYMBOL}</span></p>
                    <p>Quantité vendue: <span className="font-bold">{product.quantity}</span></p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">Aucune vente enregistrée pour déterminer les meilleurs produits.</p>
            )}
          </ReportCard>

          <ReportCard title="Meilleur(s) Vendeur(s) (par Chiffre d'Affaires)">
            {topPerformingSellersByRevenue.length > 0 ? (
               <ul className="space-y-2">
                {topPerformingSellersByRevenue.map(seller => (
                  <li key={seller.userId} className="p-3 bg-gray-50 rounded-md shadow-sm">
                    <p className="font-semibold text-teal-700">{seller.name}</p>
                    <p>Chiffre d'affaires: <span className="font-bold">{seller.revenue.toFixed(0)} {CURRENCY_SYMBOL}</span></p>
                    <p>Nombre de ventes: <span className="font-bold">{seller.salesCount}</span></p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">Aucune vente enregistrée pour déterminer les meilleurs vendeurs.</p>
            )}
          </ReportCard>
        </div>
      )}

      <ReportCard title="Tendance des Ventes (30 derniers jours - CA quotidien)">
        {salesTrendChartData.length > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={salesTrendChartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip formatter={(value: number) => `${value.toFixed(0)} ${CURRENCY_SYMBOL}`} />
            <Legend />
            <Line type="monotone" dataKey="revenue" name="Chiffre d'affaires" stroke="#8884d8" activeDot={{ r: 8 }} />
          </LineChart>
        </ResponsiveContainer>
        ) : <p className="text-gray-500">Données insuffisantes pour afficher la tendance des ventes.</p>}
      </ReportCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ReportCard title="Ventes par Produit (Top 10 par CA)">
          {salesByProductRevenue.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={salesByProductRevenue.slice(0, 10)} layout="vertical" margin={{ top: 5, right: 30, left: 120, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={100} interval={0} />
              <Tooltip formatter={(value: number) => `${value.toFixed(0)} ${CURRENCY_SYMBOL}`} />
              <Legend />
              <Bar dataKey="revenue" name="Chiffre d'affaires" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
          ) : <p className="text-gray-500">Aucune donnée de vente par produit.</p>}
        </ReportCard>
        
        <ReportCard title="Produits les Plus Vendus (Top 10 par Quantité)">
          {topProductsByQuantity.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={topProductsByQuantity} layout="vertical" margin={{ top: 5, right: 30, left: 120, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={100} interval={0} />
              <Tooltip />
              <Legend />
              <Bar dataKey="quantity" name="Quantité Vendue" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
          ) : <p className="text-gray-500">Aucune donnée sur les quantités vendues par produit.</p>}
        </ReportCard>
      </div>
      
      <ReportCard title="Répartition des Ventes par Catégorie">
        {salesByCategory.length > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie data={salesByCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} fill="#8884d8" label>
                {salesByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
            </Pie>
            <Tooltip formatter={(value: number) => `${value.toFixed(0)} ${CURRENCY_SYMBOL}`} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
        ) : <p className="text-gray-500">Aucune donnée de vente par catégorie.</p>}
      </ReportCard>

      <ReportCard title="Produits en Stock Faible">
        {lowStockProducts.length > 0 ? (
          <ul className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
            {lowStockProducts.map(product => (
              <li key={product.id} className="py-3 flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium text-gray-900">{product.name}</p>
                  <p className="text-xs text-gray-500">Catégorie: {product.category}</p>
                </div>
                <span className="text-sm font-semibold text-red-600">Stock: {product.quantityInStock} (Seuil: {product.lowStockThreshold})</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500">Aucun produit en stock faible pour le moment.</p>
        )}
      </ReportCard>
    </div>
  );
};

export default ReportsPage;