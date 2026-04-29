
import React, { useState, useEffect, useCallback } from 'react';
import { Client, Sale } from '../types';
import * as DataService from '../services/dataService';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Modal } from '../components/common/Modal';
import { Alert } from '../components/common/Alert';
import { useAuth } from '../hooks/useAuth';
import { CURRENCY_SYMBOL } from '../constants';

const ClientForm: React.FC<{ client?: Client; onClose: () => void; onSave: (clientData: Omit<Client, 'id' | 'purchaseHistory'>) => void; }> = ({ client, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    firstName: client?.firstName || '',
    lastName: client?.lastName || '',
    email: client?.email || '',
    phone: client?.phone || '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.firstName.trim()) newErrors.firstName = "Le prénom est requis.";
    if (!formData.lastName.trim()) newErrors.lastName = "Le nom de famille est requis.";
    if (!formData.email.trim()) {
      newErrors.email = "L'email est requis.";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "L'adresse email n'est pas valide.";
    }
    // Phone is optional based on spec, but could be validated if needed
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSave(formData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Prénom" name="firstName" value={formData.firstName} onChange={handleChange} error={errors.firstName} required />
        <Input label="Nom" name="lastName" value={formData.lastName} onChange={handleChange} error={errors.lastName} required />
      </div>
      <Input label="Email" name="email" type="email" value={formData.email} onChange={handleChange} error={errors.email} required />
      <Input label="Téléphone" name="phone" value={formData.phone} onChange={handleChange} error={errors.phone} />
      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="secondary" onClick={onClose}>Annuler</Button>
        <Button type="submit" variant="primary">Enregistrer</Button>
      </div>
    </form>
  );
};

const ClientsPage: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | undefined>(undefined);
  const [viewingClient, setViewingClient] = useState<Client | undefined>(undefined);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const { isAdmin } = useAuth(); // Or any role that can manage clients

  const fetchClients = useCallback(() => {
    setIsLoading(true);
    setClients(DataService.getClients());
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  const handleAddClient = () => {
    setEditingClient(undefined);
    setIsModalOpen(true);
  };

  const handleEditClient = (client: Client) => {
    setEditingClient(client);
    setIsModalOpen(true);
  };

  const handleDeleteClient = (clientId: string) => {
    // Check if client has sales history before deleting, or handle cascading deletes if necessary
    // For now, simple deletion
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce client ?")) {
      const success = DataService.deleteClient(clientId);
      if(success){
        setNotification({type: 'success', message: 'Client supprimé avec succès !'});
        fetchClients();
      } else {
        setNotification({type: 'error', message: 'Erreur lors de la suppression du client.'});
      }
       setTimeout(() => setNotification(null), 3000);
    }
  };

  const handleSaveClient = (clientData: Omit<Client, 'id' | 'purchaseHistory'>) => {
    if (editingClient) {
      DataService.updateClient({ ...editingClient, ...clientData });
      setNotification({type: 'success', message: 'Client mis à jour avec succès !'});
    } else {
      DataService.addClient(clientData);
      setNotification({type: 'success', message: 'Client ajouté avec succès !'});
    }
    fetchClients();
    setIsModalOpen(false);
    setEditingClient(undefined);
    setTimeout(() => setNotification(null), 3000);
  };
  
  const handleViewHistory = (client: Client) => {
     // The purchase history is already part of the client object in this simplified localstorage version
     // If it were IDs, we'd fetch sales by those IDs here.
    const clientSales = DataService.getSales().filter(sale => sale.clientId === client.id);
    setViewingClient({...client, purchaseHistory: clientSales});
    setIsHistoryModalOpen(true);
  };


  const filteredClients = clients.filter(client =>
    `${client.firstName} ${client.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.phone.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) return <div className="text-center p-8">Chargement des clients...</div>;

  return (
    <div className="container mx-auto p-4">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h1 className="text-3xl font-bold text-gray-800">Gestion des Clients</h1>
        <Button onClick={handleAddClient} variant="primary">Ajouter un Client</Button>
      </div>

      {notification && <Alert type={notification.type} message={notification.message} onClose={() => setNotification(null)} className="mb-4"/>}

      <Input 
        placeholder="Rechercher des clients (nom, email, téléphone)..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        containerClassName="mb-6"
      />

      <div className="bg-white shadow-xl rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nom Complet</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Téléphone</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Achats</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredClients.length > 0 ? filteredClients.map((client) => (
                <tr key={client.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{client.firstName} {client.lastName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{client.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{client.phone}</td>
                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                     {(client.purchaseHistory?.length || DataService.getSales().filter(s=>s.clientId === client.id).length) > 0 ? (
                        <Button variant="secondary" size="sm" onClick={() => handleViewHistory(client)}>Voir Historique</Button>
                     ) : (
                        "Aucun achat"
                     )}
                   </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    <Button variant="warning" size="sm" onClick={() => handleEditClient(client)}>Modifier</Button>
                    {isAdmin && <Button variant="danger" size="sm" onClick={() => handleDeleteClient(client.id)}>Supprimer</Button> }
                  </td>
                </tr>
              )) : (
                 <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-500">
                    Aucun client trouvé. <br/>
                    {clients.length === 0 && searchTerm === '' && (
                      <Button onClick={handleAddClient} variant="primary" size="sm" className="mt-2">Ajouter votre premier client</Button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => { setIsModalOpen(false); setEditingClient(undefined); }}
          title={editingClient ? 'Modifier le Client' : 'Ajouter un Client'}
        >
          <ClientForm
            client={editingClient}
            onClose={() => { setIsModalOpen(false); setEditingClient(undefined); }}
            onSave={handleSaveClient}
          />
        </Modal>
      )}

      {isHistoryModalOpen && viewingClient && (
        <Modal
            isOpen={isHistoryModalOpen}
            onClose={() => { setIsHistoryModalOpen(false); setViewingClient(undefined); }}
            title={`Historique d'achats de ${viewingClient.firstName} ${viewingClient.lastName}`}
        >
            {viewingClient.purchaseHistory && viewingClient.purchaseHistory.length > 0 ? (
                <ul className="space-y-3 max-h-96 overflow-y-auto">
                    {viewingClient.purchaseHistory.map((sale: Sale) => (
                        <li key={sale.id} className="p-3 bg-gray-50 rounded-md shadow-sm">
                            <div className="flex justify-between items-center mb-1">
                                <span className="font-semibold text-indigo-600">Vente #{sale.id.substring(0,8)}...</span>
                                <span className="text-xs text-gray-500">{new Date(sale.date).toLocaleDateString('fr-FR')}</span>
                            </div>
                            <ul className="list-disc list-inside pl-2 text-sm text-gray-700">
                                {sale.items.map(item => (
                                    <li key={item.productId}>{item.productName}: {item.quantity} x {item.unitPrice.toFixed(0)} {CURRENCY_SYMBOL}</li>
                                ))}
                            </ul>
                            <p className="text-right font-semibold mt-1">Total: {sale.totalAmount.toFixed(0)} {CURRENCY_SYMBOL}</p>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-gray-600">Ce client n'a aucun historique d'achat.</p>
            )}
             <div className="flex justify-end pt-4 mt-4 border-t">
                <Button variant="secondary" onClick={() => { setIsHistoryModalOpen(false); setViewingClient(undefined); }}>Fermer</Button>
            </div>
        </Modal>
      )}
    </div>
  );
};

export default ClientsPage;