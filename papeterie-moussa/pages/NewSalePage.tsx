
import React, { useState, useEffect, useCallback, ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Product, Client, SaleItem } from '../types';
import * as DataService from '../services/dataService';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/common/Button';
import { Select, Input } from '../components/common/Input';
import { Alert } from '../components/common/Alert';
import { ROUTE_PATHS, CURRENCY_SYMBOL } from '../constants';

const NewSalePage: React.FC = () => {
  const [availableProducts, setAvailableProducts] = useState<Product[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const fetchInitialData = useCallback(() => {
    setAvailableProducts(DataService.getProducts().filter(p => p.quantityInStock > 0));
    setClients(DataService.getClients());
  }, []);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  const handleAddProductToCart = () => {
    setError(null);
    if (!selectedProductId || quantity <= 0) {
      setError("Veuillez sélectionner un produit et une quantité valide.");
      return;
    }
    const product = availableProducts.find(p => p.id === selectedProductId);
    if (!product) {
      setError("Produit non trouvé.");
      return;
    }
    if (product.quantityInStock < quantity) {
      setError(`Stock insuffisant pour ${product.name}. Disponible: ${product.quantityInStock}`);
      return;
    }

    const existingCartItemIndex = cart.findIndex(item => item.productId === selectedProductId);
    if (existingCartItemIndex > -1) {
      const updatedCart = [...cart];
      const newQuantity = updatedCart[existingCartItemIndex].quantity + quantity;
      if (product.quantityInStock < newQuantity) {
        setError(`Stock insuffisant pour ${product.name} (total demandé: ${newQuantity}). Disponible: ${product.quantityInStock}`);
        return;
      }
      updatedCart[existingCartItemIndex].quantity = newQuantity;
      updatedCart[existingCartItemIndex].totalPrice = newQuantity * product.price;
      setCart(updatedCart);
    } else {
      setCart(prevCart => [
        ...prevCart,
        {
          productId: product.id,
          productName: product.name,
          quantity: quantity,
          unitPrice: product.price,
          totalPrice: product.price * quantity,
        },
      ]);
    }
    setSelectedProductId('');
    setQuantity(1);
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart(prevCart => prevCart.filter(item => item.productId !== productId));
  };

  const handleUpdateQuantityInCart = (productId: string, newQuantity: number) => {
    const product = availableProducts.find(p => p.id === productId);
    if (!product) return;

    if (newQuantity <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    if (product.quantityInStock < newQuantity) {
       setError(`Stock insuffisant pour ${product.name} (max: ${product.quantityInStock})`);
       setCart(prevCart => prevCart.map(item =>
        item.productId === productId ? { ...item, quantity: product.quantityInStock, totalPrice: product.quantityInStock * item.unitPrice } : item
      ));
      return;
    }
    setError(null);
    setCart(prevCart => prevCart.map(item =>
        item.productId === productId ? { ...item, quantity: newQuantity, totalPrice: newQuantity * item.unitPrice } : item
      ));
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.totalPrice, 0);

  const handleSubmitSale = async () => {
    setError(null);
    setSuccessMessage(null);
    if (cart.length === 0) {
      setError("Le panier est vide. Veuillez ajouter des produits.");
      return;
    }
    if (!currentUser) {
      setError("Utilisateur non authentifié. Veuillez vous reconnecter.");
      return;
    }

    setIsLoading(true);
    const saleData = {
      items: cart,
      clientId: selectedClientId || undefined, // Pass undefined if no client selected
      soldByUserId: currentUser.id,
    };
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 700));
    const result = DataService.recordSale(saleData, currentUser.id);
    setIsLoading(false);

    if (result) {
      setSuccessMessage(`Vente #${result.id} enregistrée avec succès ! Montant total: ${result.totalAmount.toFixed(0)} ${CURRENCY_SYMBOL}.`);
      setCart([]);
      setSelectedClientId('');
      fetchInitialData(); // Refresh product stock
      setTimeout(() => {
        setSuccessMessage(null);
        navigate(ROUTE_PATHS.SALES);
      }, 3000);
    } else {
      setError("Erreur lors de l'enregistrement de la vente. Vérifiez le stock des produits.");
      fetchInitialData(); // Potentially stock changed or other error
    }
  };

  const productOptions = availableProducts.map(p => ({ value: p.id, label: `${p.name} (${p.price.toFixed(0)} ${CURRENCY_SYMBOL}) - Stock: ${p.quantityInStock}` }));
  const clientOptions = [{value: '', label: 'Aucun client (Vente au comptant)'}, ...clients.map(c => ({ value: c.id, label: `${c.firstName} ${c.lastName} (${c.email})` }))];

  return (
    <div className="container mx-auto p-4 space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Nouvelle Vente</h1>

      {error && <Alert type="error" message={error} onClose={() => setError(null)} className="mb-4"/>}
      {successMessage && <Alert type="success" message={successMessage} className="mb-4"/>}

      {/* Product Selection */}
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <h2 className="text-xl font-semibold text-gray-700 mb-4">Ajouter un Produit au Panier</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <Select
            label="Produit"
            options={productOptions}
            value={selectedProductId}
            onChange={(e: ChangeEvent<HTMLSelectElement>) => setSelectedProductId(e.target.value)}
            placeholder="Sélectionner un produit"
          />
          <Input
            label="Quantité"
            type="number"
            min="1"
            value={quantity.toString()}
            onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 1)}
          />
          <Button onClick={handleAddProductToCart} disabled={!selectedProductId || quantity <=0}>Ajouter au Panier</Button>
        </div>
      </div>

      {/* Cart Display */}
      {cart.length > 0 && (
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Panier</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Produit</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Quantité</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Prix Unitaire</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Total</th>
                  <th className="px-4 py-2 text-center text-xs font-medium text-gray-500">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {cart.map(item => (
                  <tr key={item.productId}>
                    <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900">{item.productName}</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm">
                      <Input 
                        type="number"
                        min="1"
                        value={item.quantity.toString()}
                        onChange={(e) => handleUpdateQuantityInCart(item.productId, parseInt(e.target.value,10))}
                        className="w-20 py-1" // Smaller input
                        />
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{item.unitPrice.toFixed(0)} {CURRENCY_SYMBOL}</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500 font-semibold">{item.totalPrice.toFixed(0)} {CURRENCY_SYMBOL}</td>
                    <td className="px-4 py-2 whitespace-nowrap text-center">
                      <Button variant="danger" size="sm" onClick={() => handleRemoveFromCart(item.productId)}>Retirer</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 text-right">
            <p className="text-2xl font-bold text-gray-800">Total à Payer: {totalAmount.toFixed(0)} {CURRENCY_SYMBOL}</p>
          </div>
        </div>
      )}

      {/* Client Selection & Finalize Sale */}
      {cart.length > 0 && (
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Finaliser la Vente</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <Select
              label="Client (Optionnel)"
              options={clientOptions}
              value={selectedClientId}
              onChange={(e: ChangeEvent<HTMLSelectElement>) => setSelectedClientId(e.target.value)}
              placeholder="Sélectionner un client ou vente au comptant"
            />
            <Button onClick={handleSubmitSale} variant="success" size="lg" isLoading={isLoading} disabled={cart.length === 0}>
              Encaisser {totalAmount.toFixed(0)} {CURRENCY_SYMBOL}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NewSalePage;