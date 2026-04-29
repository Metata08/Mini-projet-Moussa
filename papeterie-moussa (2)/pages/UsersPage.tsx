
import React, { useState, useEffect, useCallback } from 'react';
import { User, UserRole } from '../types';
import * as DataService from '../services/dataService';
import { Button } from '../components/common/Button';
import { Input, Select } from '../components/common/Input';
import { Modal } from '../components/common/Modal';
import { Alert } from '../components/common/Alert';
import { useAuth } from '../hooks/useAuth'; // For checking if current user is admin

// This form should not allow editing current user's role or deleting self.
const UserForm: React.FC<{ user?: User; onClose: () => void; onSave: (userData: Partial<User>) => void; isEditingSelf: boolean; }> = ({ user, onClose, onSave, isEditingSelf }) => {
  const [formData, setFormData] = useState({
    username: user?.username || '',
    fullName: user?.fullName || '',
    role: user?.role || UserRole.VENDEUR,
    password: '', // For new user or password change
    confirmPassword: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.username.trim()) newErrors.username = "Le nom d'utilisateur est requis.";
    if (!formData.fullName.trim()) newErrors.fullName = "Le nom complet est requis.";
    if (!user) { // New user
        if (!formData.password) newErrors.password = "Le mot de passe est requis.";
    }
    if (formData.password && formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = "Les mots de passe ne correspondent pas.";
    }
    if (formData.password && formData.password.length < 6) {
        newErrors.password = "Le mot de passe doit comporter au moins 6 caractères.";
    }
    // Role validation could be added if necessary
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      const dataToSave: Partial<User> = {
        username: formData.username,
        fullName: formData.fullName,
        role: formData.role,
      };
      if (formData.password) { // Only include password if it's being set/changed
        dataToSave.passwordHash = formData.password; // In real app, hash this
      }
      onSave(dataToSave);
    }
  };

  const roleOptions = Object.values(UserRole).map(role => ({ value: role, label: role }));

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input label="Nom d'utilisateur" name="username" value={formData.username} onChange={handleChange} error={errors.username} required disabled={!!user} /> {/* Username usually not editable */}
      <Input label="Nom Complet" name="fullName" value={formData.fullName} onChange={handleChange} error={errors.fullName} required />
      <Select label="Rôle" name="role" value={formData.role} onChange={handleChange} options={roleOptions} error={errors.role} required disabled={isEditingSelf}/>
      <Input label={user ? "Nouveau Mot de Passe (laisser vide pour ne pas changer)" : "Mot de Passe"} name="password" type="password" value={formData.password} onChange={handleChange} error={errors.password} />
      {formData.password && <Input label="Confirmer Mot de Passe" name="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleChange} error={errors.confirmPassword} />}
      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="secondary" onClick={onClose}>Annuler</Button>
        <Button type="submit" variant="primary">Enregistrer</Button>
      </div>
    </form>
  );
};


const UsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | undefined>(undefined);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const { currentUser } = useAuth(); // Check if current user is admin

  const fetchUsers = useCallback(() => {
    setIsLoading(true);
    setUsers(DataService.getUsers());
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleAddUser = () => {
    setEditingUser(undefined);
    setIsModalOpen(true);
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setIsModalOpen(true);
  };

  const handleDeleteUser = (userId: string) => {
    if (userId === currentUser?.id) {
      setNotification({type: 'error', message: 'Vous ne pouvez pas supprimer votre propre compte.'});
      setTimeout(() => setNotification(null), 3000);
      return;
    }
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")) {
      const success = DataService.deleteUser(userId);
       if(success) {
        setNotification({type: 'success', message: 'Utilisateur supprimé avec succès !'});
        fetchUsers();
      } else {
        setNotification({type: 'error', message: 'Erreur lors de la suppression.'});
      }
      setTimeout(() => setNotification(null), 3000);
    }
  };

  const handleSaveUser = (userData: Partial<User>) => {
    if (editingUser) {
      DataService.updateUser({ ...editingUser, ...userData });
      setNotification({type: 'success', message: 'Utilisateur mis à jour avec succès !'});
    } else {
      DataService.addUser(userData as Omit<User, 'id'>); // Cast as new user data
      setNotification({type: 'success', message: 'Utilisateur ajouté avec succès !'});
    }
    fetchUsers();
    setIsModalOpen(false);
    setEditingUser(undefined);
    setTimeout(() => setNotification(null), 3000);
  };

  if (isLoading) return <div className="text-center p-8">Chargement des utilisateurs...</div>;
  if (currentUser?.role !== UserRole.ADMINISTRATEUR) return <div className="text-center p-8 text-red-500">Accès non autorisé.</div>;

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Gestion des Utilisateurs</h1>
        <Button onClick={handleAddUser} variant="primary">Ajouter un Utilisateur</Button>
      </div>

      {notification && <Alert type={notification.type} message={notification.message} onClose={() => setNotification(null)} className="mb-4"/>}

      <div className="bg-white shadow-xl rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nom d'utilisateur</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nom Complet</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rôle</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.username}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.fullName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                     <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.role === UserRole.ADMINISTRATEUR ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                        {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    <Button variant="warning" size="sm" onClick={() => handleEditUser(user)}>Modifier</Button>
                    {user.id !== currentUser?.id && ( // Can't delete self
                      <Button variant="danger" size="sm" onClick={() => handleDeleteUser(user.id)}>Supprimer</Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => { setIsModalOpen(false); setEditingUser(undefined); }}
          title={editingUser ? "Modifier l'Utilisateur" : "Ajouter un Utilisateur"}
        >
          <UserForm
            user={editingUser}
            onClose={() => { setIsModalOpen(false); setEditingUser(undefined); }}
            onSave={handleSaveUser}
            isEditingSelf={editingUser?.id === currentUser?.id}
          />
        </Modal>
      )}
    </div>
  );
};

export default UsersPage;
