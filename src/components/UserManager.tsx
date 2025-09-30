import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Shield, User, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { User as UserType } from '../types';

export default function UserManager({ isEmbedded = false }: { isEmbedded?: boolean }) {
  const [users, setUsers] = useState<UserType[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<UserType | null>(null);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    email: '',
    username: '',
    full_name: '',
    password: '',
    is_admin: false,
    user_type: 'installer' as 'installer' | 'client'
  });

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    // Mock data for demo
    const mockUsers: UserType[] = [
      {
        id: 'demo-user-123',
        email: 'admin@ofertasystem.com',
        username: 'admin',
        full_name: 'Administrator',
        is_admin: true,
        user_type: 'installer' as const,
        created_at: '2024-01-01T00:00:00Z'
      },
      {
        id: 'user-456',
        email: 'user@ofertasystem.com',
        username: 'user1',
        full_name: 'Përdorues Normal',
        is_admin: false,
        user_type: 'installer' as const,
        created_at: '2024-01-15T00:00:00Z'
      },
      {
        id: 'user-789',
        email: 'sales@ofertasystem.com',
        username: 'sales',
        full_name: 'Shitës',
        is_admin: false,
        user_type: 'installer' as const,
        created_at: '2024-02-01T00:00:00Z'
      },
    ];
    setUsers(mockUsers);
    return;

    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingUser) {
        // Update existing user
        const updatedUser = {
          ...editingUser,
          email: formData.email,
          username: formData.username,
          full_name: formData.full_name,
          is_admin: formData.is_admin,
          user_type: formData.user_type
        };
        setUsers(prev => prev.map(u => u.id === editingUser.id ? updatedUser : u));
        alert('Përdoruesi u përditësua me sukses!');
      } else {
        // Create new user
        const newUser: UserType = {
          id: Date.now().toString(),
          email: formData.email,
          username: formData.username,
          full_name: formData.full_name,
          is_admin: formData.is_admin,
          user_type: formData.user_type,
          created_at: new Date().toISOString()
        };
        setUsers(prev => [newUser, ...prev]);
        alert('Përdoruesi u shtua me sukses!');
      }

      resetForm();
    } catch (error) {
      console.error('Error saving user:', error);
      alert('Gabim gjatë ruajtjes së përdoruesit');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user: UserType) => {
    setEditingUser(user);
    setFormData({
      email: user.email,
      username: user.username,
      full_name: user.full_name,
      password: '',
      is_admin: user.is_admin,
      user_type: user.user_type
    });
    setShowForm(true);
  };

  const handleDelete = async (userId: string) => {
    if (!confirm('Jeni të sigurt që doni të fshini këtë përdorues?')) return;

    try {
      setUsers(prev => prev.filter(u => u.id !== userId));
      alert('Përdoruesi u fshi me sukses!');
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Gabim gjatë fshirjes së përdoruesit');
    }
  };

  const resetForm = () => {
    setFormData({
      email: '',
      username: '',
      full_name: '',
      password: '',
      is_admin: false,
      user_type: 'client'
    });
    setEditingUser(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-8">
      {!isEmbedded && (
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Menaxhimi i Përdoruesve</h1>
            <p className="text-gray-600 mt-2">Menaxho qasjen dhe lejet e përdoruesve</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <Plus className="h-5 w-5" />
            <span>Shto Përdorues</span>
          </button>
        </div>
      )}

      {isEmbedded && (
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900">Menaxhimi i Përdoruesve</h2>
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Shto Përdorues</span>
          </button>
        </div>
      )}
      {/* Users Table */}
      <div className={`${isEmbedded ? 'bg-gray-50' : 'bg-white'} rounded-xl ${isEmbedded ? '' : 'shadow-sm border border-gray-200'} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Përdoruesi
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Roli
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Lloji
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Data e Regjistrimit
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Veprime
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map(user => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                          <User className="h-5 w-5 text-gray-500" />
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {user.full_name}
                        </div>
                        <div className="text-sm text-gray-500">
                          @{user.username}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{user.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      user.is_admin 
                        ? 'bg-purple-100 text-purple-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {user.is_admin && <Shield className="h-3 w-3 mr-1" />}
                      {user.is_admin ? 'Administrator' : 'Përdorues'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      user.user_type === 'installer' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {user.user_type === 'installer' ? 'Montues' : 'Klient'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(user.created_at).toLocaleDateString('sq-AL')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => handleEdit(user)}
                        className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edito"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(user.id)}
                        className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Fshi"
                        disabled={user.id === 'demo-user-123'} // Prevent deleting demo admin
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  {editingUser ? 'Edito Përdoruesin' : 'Shto Përdorues të Ri'}
                </h2>
                <button
                  onClick={resetForm}
                  className="p-2 text-gray-500 hover:text-gray-700 rounded-lg"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Emri i plotë
                  </label>
                  <input
                    type="text"
                    value={formData.full_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Username
                  </label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>

                {!editingUser && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Fjalëkalimi
                    </label>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required={!editingUser}
                      minLength={6}
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Lloji i përdoruesit
                  </label>
                  <select
                    value={formData.user_type}
                    onChange={(e) => setFormData(prev => ({ ...prev, user_type: e.target.value as any }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="client">Klient i rregullt</option>
                    <option value="installer">Montues</option>
                  </select>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="is_admin"
                    checked={formData.is_admin}
                    onChange={(e) => setFormData(prev => ({ ...prev, is_admin: e.target.checked }))}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="is_admin" className="ml-2 block text-sm text-gray-900">
                    Administrator (qasje e plotë në sistem)
                  </label>
                </div>

                <div className="flex space-x-4 pt-4">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Anulo
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                  >
                    {loading ? 'Po ruhet...' : (editingUser ? 'Përditëso' : 'Ruaj')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}