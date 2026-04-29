
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getProducts, getSales, getClients } from '../services/dataService';
import { Product, Sale, Client, ProductCategory } from '../types';
import { ROUTE_PATHS, CURRENCY_SYMBOL } from '../constants';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';


const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; linkTo?: string, bgColorClass?: string }> = ({ title, value, icon, linkTo, bgColorClass = "bg-indigo-500" }) => (
  <div className={`shadow-lg rounded-xl p-6 text-white ${bgColorClass} transform hover:scale-105 transition-transform duration-300`}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium uppercase tracking-wider opacity-80">{title}</p>
        <p className="text-3xl font-bold">{value}</p>
      </div>
      <div className="text-4xl opacity-70">{icon}</div>
    </div>
    {linkTo && (
      <Link to={linkTo} className="block mt-4 text-sm font-medium hover:underline opacity-90">
        Voir plus &rarr;
      </Link>
    )}
  </div>
);

const DashboardPage: React.FC = () => {
  const { currentUser } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setProducts(getProducts());
    setSales(getSales());
    setClients(getClients());
    setLoading(false);
  }, []);

  if (loading) {
    return <div className="text-center py-10">Chargement des données du dashboard...</div>;
  }

  const totalSalesAmount = sales.reduce((sum, sale) => sum + sale.totalAmount, 0);
  const lowStockProducts = products.filter(p => p.quantityInStock <= p.lowStockThreshold).length;

  const salesByCategory = products.reduce((acc, product) => {
    const categorySales = sales
      .flatMap(sale => sale.items)
      .filter(item => item.productId === product.id)
      .reduce((sum, item) => sum + item.totalPrice, 0);
    
    if (acc[product.category]) {
      acc[product.category] += categorySales;
    } else {
      acc[product.category] = categorySales;
    }
    return acc;
  }, {} as Record<ProductCategory, number>);

  const salesByCategoryChartData = Object.entries(salesByCategory)
    .map(([name, value]) => ({ name, value }))
    .filter(item => item.value > 0);
  
  const PIE_COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  const salesLast7Days = sales.filter(sale => {
    const saleDate = new Date(sale.date);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return saleDate >= sevenDaysAgo;
  });

  const salesByDay = salesLast7Days.reduce((acc, sale) => {
    const day = new Date(sale.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' });
    acc[day] = (acc[day] || 0) + sale.totalAmount;
    return acc;
  }, {} as Record<string, number>);

  const salesByDayChartData = Object.entries(salesByDay).map(([name, Sales]) => ({ name, Sales }));


  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-gray-800">Bonjour, {currentUser?.fullName}!</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard title="Chiffre d'affaires total" value={`${totalSalesAmount.toFixed(0)} ${CURRENCY_SYMBOL}`} icon="💰" linkTo={ROUTE_PATHS.REPORTS} bgColorClass="bg-green-500"/>
        <StatCard title="Nombre de produits" value={products.length} icon="📦" linkTo={ROUTE_PATHS.PRODUCTS} bgColorClass="bg-blue-500"/>
        <StatCard title="Clients enregistrés" value={clients.length} icon="👥" linkTo={ROUTE_PATHS.CLIENTS} bgColorClass="bg-purple-500"/>
        <StatCard title="Produits en stock faible" value={lowStockProducts} icon="⚠️" linkTo={ROUTE_PATHS.PRODUCTS} bgColorClass="bg-red-500"/>
        <StatCard title="Nombre de ventes" value={sales.length} icon="🛒" linkTo={ROUTE_PATHS.SALES} bgColorClass="bg-yellow-500 text-gray-800"/>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Ventes par catégorie (Total)</h2>
          {salesByCategoryChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={salesByCategoryChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                    {salesByCategoryChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                </Pie>
                <Tooltip formatter={(value: number) => `${value.toFixed(0)} ${CURRENCY_SYMBOL}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500">Pas de données de vente par catégorie pour le moment.</p>
          )}
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Ventes des 7 derniers jours</h2>
           {salesByDayChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
                <BarChart data={salesByDayChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value: number) => `${value.toFixed(0)} ${CURRENCY_SYMBOL}`} />
                <Legend />
                <Bar dataKey="Sales" fill="#82ca9d" />
                </BarChart>
            </ResponsiveContainer>
             ) : (
            <p className="text-gray-500">Pas de ventes enregistrées ces 7 derniers jours.</p>
          )}
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-lg">
        <h2 className="text-xl font-semibold text-gray-700 mb-4">Accès rapides</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          <Link to={ROUTE_PATHS.NEW_SALE} className="bg-indigo-100 hover:bg-indigo-200 text-indigo-700 font-semibold p-4 rounded-lg text-center transition-colors">
            Nouvelle Vente
          </Link>
          <Link to={ROUTE_PATHS.PRODUCTS} className="bg-green-100 hover:bg-green-200 text-green-700 font-semibold p-4 rounded-lg text-center transition-colors">
            Gérer Produits
          </Link>
           <Link to={ROUTE_PATHS.CLIENTS} className="bg-purple-100 hover:bg-purple-200 text-purple-700 font-semibold p-4 rounded-lg text-center transition-colors">
            Gérer Clients
          </Link>
          <Link to={ROUTE_PATHS.REPORTS} className="bg-yellow-100 hover:bg-yellow-200 text-yellow-700 font-semibold p-4 rounded-lg text-center transition-colors">
            Voir Rapports
          </Link>
        </div>
      </div>

    </div>
  );
};

export default DashboardPage;