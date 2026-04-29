
import React, { useState, useEffect, useCallback } from 'react';
import { Product, ProductCategory } from '../types';
import * as DataService from '../services/dataService';
import { Button } from '../components/common/Button';
import { Input, Textarea, Select } from '../components/common/Input';
import { Modal } from '../components/common/Modal';
import { Alert } from '../components/common/Alert';
import { useAuth } from '../hooks/useAuth';
import { CURRENCY_SYMBOL } from '../constants';

const ProductForm: React.FC<{ product?: Product; onClose: () => void; onSave: (product: Product) => void; }> = ({ product, onClose, onSave }) => {
  const [formData, setFormData] = useState<Partial<Product>>(
    product || {
      name: '',
      description: '',
      price: 0,
      quantityInStock: 0,
      category: ProductCategory.PAPETERIE,
      lowStockThreshold: 5,
    }
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'price' || name === 'quantityInStock' || name === 'lowStockThreshold' ? parseFloat(value) || 0 : value }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.name?.trim()) newErrors.name = "Le nom est requis.";
    if (formData.price == null || formData.price < 0) newErrors.price = "Le prix doit être positif.";
    if (formData.quantityInStock == null || formData.quantityInStock < 0) newErrors.quantityInStock = "La quantité doit être positive.";
    if (formData.lowStockThreshold == null || formData.lowStockThreshold < 0) newErrors.lowStockThreshold = "Le seuil de stock faible doit être positif.";
    if (!formData.category) newErrors.category = "La catégorie est requise.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSave(formData as Product); // Assume all fields are present by now
    }
  };

  const categoryOptions = Object.values(ProductCategory).map(cat => ({ value: cat, label: cat }));

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input label="Nom du Produit" name="name" value={formData.name} onChange={handleChange} error={errors.name} required />
      <Textarea label="Description" name="description" value={formData.description} onChange={handleChange} error={errors.description} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label={`Prix (${CURRENCY_SYMBOL})`} name="price" type="number" step="1" value={formData.price?.toString()} onChange={handleChange} error={errors.price} required />
        <Input label="Quantité en Stock" name="quantityInStock" type="number" value={formData.quantityInStock?.toString()} onChange={handleChange} error={errors.quantityInStock} required />
      </div>
       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Seuil Stock Faible" name="lowStockThreshold" type="number" value={formData.lowStockThreshold?.toString()} onChange={handleChange} error={errors.lowStockThreshold} required />
        <Select label="Catégorie" name="category" value={formData.category} onChange={handleChange} options={categoryOptions} error={errors.category} required />
      </div>
      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="secondary" onClick={onClose}>Annuler</Button>
        <Button type="submit" variant="primary">Enregistrer</Button>
      </div>
    </form>
  );
};


const ProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>(undefined);
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const { isAdmin } = useAuth(); // Assuming only admin can manage products

  const fetchProducts = useCallback(() => {
    setIsLoading(true);
    setProducts(DataService.getProducts());
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleAddProduct = () => {
    setEditingProduct(undefined);
    setIsModalOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleDeleteProduct = (productId: string) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce produit ?")) {
      const success = DataService.deleteProduct(productId);
      if(success) {
        setNotification({type: 'success', message: 'Produit supprimé avec succès !'});
        fetchProducts();
      } else {
        setNotification({type: 'error', message: 'Erreur lors de la suppression du produit.'});
      }
      setTimeout(() => setNotification(null), 3000);
    }
  };

  const handleSaveProduct = (productData: Product) => {
    if (editingProduct) { // Editing existing product
      DataService.updateProduct({ ...editingProduct, ...productData });
      setNotification({type: 'success', message: 'Produit mis à jour avec succès !'});
    } else { // Adding new product
      DataService.addProduct(productData);
      setNotification({type: 'success', message: 'Produit ajouté avec succès !'});
    }
    fetchProducts();
    setIsModalOpen(false);
    setEditingProduct(undefined);
    setTimeout(() => setNotification(null), 3000);
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) return <div className="text-center p-8">Chargement des produits...</div>;

  return (
    <div className="container mx-auto p-4">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h1 className="text-3xl font-bold text-gray-800">Gestion des Produits</h1>
        {isAdmin && (
          <Button onClick={handleAddProduct} variant="primary">
            Ajouter un Produit
          </Button>
        )}
      </div>

      {notification && <Alert type={notification.type} message={notification.message} onClose={() => setNotification(null)} className="mb-4"/>}
      
      <Input 
        placeholder="Rechercher des produits (nom, catégorie, description)..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        containerClassName="mb-6"
      />

      <div className="bg-white shadow-xl rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nom</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Catégorie</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prix</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Seuil Bas</th>
                 {isAdmin && <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredProducts.length > 0 ? filteredProducts.map((product) => (
                <tr key={product.id} className={`${product.quantityInStock <= product.lowStockThreshold ? 'bg-red-50 hover:bg-red-100' : 'hover:bg-gray-50'}`}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-semibold text-gray-900">{product.name}</div>
                    <div className="text-xs text-gray-500 truncate max-w-xs">{product.description}</div>
                    {product.quantityInStock <= product.lowStockThreshold && <span className="text-xs font-bold text-red-600">STOCK FAIBLE!</span>}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.category}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.price.toFixed(0)} {CURRENCY_SYMBOL}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-700">{product.quantityInStock}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.lowStockThreshold}</td>
                  {isAdmin && (
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                      <Button variant="warning" size="sm" onClick={() => handleEditProduct(product)}>Modifier</Button>
                      <Button variant="danger" size="sm" onClick={() => handleDeleteProduct(product.id)}>Supprimer</Button>
                    </td>
                  )}
                </tr>
              )) : (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5} className="px-6 py-12 text-center text-sm text-gray-500">
                    Aucun produit trouvé. <br/>
                    {products.length === 0 && searchTerm === '' && isAdmin && (
                      <Button onClick={handleAddProduct} variant="primary" size="sm" className="mt-2">Ajouter votre premier produit</Button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isAdmin && isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => { setIsModalOpen(false); setEditingProduct(undefined); }}
          title={editingProduct ? 'Modifier le Produit' : 'Ajouter un Produit'}
        >
          <ProductForm
            product={editingProduct}
            onClose={() => { setIsModalOpen(false); setEditingProduct(undefined); }}
            onSave={handleSaveProduct}
          />
        </Modal>
      )}
    </div>
  );
};

export default ProductsPage;