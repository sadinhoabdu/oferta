import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, X, Tag } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  label: string;
  description?: string;
  created_at: string;
}

interface CategoryManagerProps {
  isEmbedded?: boolean;
  onCategoriesChange?: (categories: Category[]) => void;
}

export default function CategoryManager({ isEmbedded = false, onCategoriesChange }: CategoryManagerProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    label: '',
    description: ''
  });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    // Mock data for demo - default categories
    const defaultCategories: Category[] = [
      {
        id: '1',
        name: 'kamera',
        label: 'Kamera',
        description: 'Kamera sigurie dhe monitorimi',
        created_at: new Date().toISOString()
      },
      {
        id: '2',
        name: 'nvr',
        label: 'NVR',
        description: 'Network Video Recorder',
        created_at: new Date().toISOString()
      },
      {
        id: '3',
        name: 'kabllo',
        label: 'Kabllo',
        description: 'Kabllo dhe lidhje',
        created_at: new Date().toISOString()
      },
      {
        id: '4',
        name: 'aksesor',
        label: 'Aksesorë',
        description: 'Aksesorë dhe pjesë plotësuese',
        created_at: new Date().toISOString()
      },
      {
        id: '5',
        name: 'sherbim',
        label: 'Shërbime',
        description: 'Shërbime profesionale',
        created_at: new Date().toISOString()
      },
      {
        id: '6',
        name: 'network',
        label: 'Network',
        description: 'Pajisje rrjeti dhe komunikimi',
        created_at: new Date().toISOString()
      },
      {
        id: '7',
        name: 'rec',
        label: 'REC',
        description: 'Pajisje regjistrimi dhe ruajtjeje',
        created_at: new Date().toISOString()
      }
    ];
    
    setCategories(defaultCategories);
    if (onCategoriesChange) {
      onCategoriesChange(defaultCategories);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Generate name from label (lowercase, no spaces)
      const generatedName = formData.label.toLowerCase()
        .replace(/[^a-z0-9]/g, '')
        .substring(0, 20);

      if (editingCategory) {
        // Update existing category
        const updatedCategory = {
          ...editingCategory,
          name: generatedName,
          label: formData.label,
          description: formData.description
        };
        const newCategories = categories.map(c => c.id === editingCategory.id ? updatedCategory : c);
        setCategories(newCategories);
        if (onCategoriesChange) {
          onCategoriesChange(newCategories);
        }
        alert('Kategoria u përditësua me sukses!');
      } else {
        // Create new category
        const newCategory: Category = {
          id: Date.now().toString(),
          name: generatedName,
          label: formData.label,
          description: formData.description,
          created_at: new Date().toISOString()
        };
        const newCategories = [...categories, newCategory];
        setCategories(newCategories);
        if (onCategoriesChange) {
          onCategoriesChange(newCategories);
        }
        alert('Kategoria u shtua me sukses!');
      }

      resetForm();
    } catch (error) {
      console.error('Error saving category:', error);
      alert('Gabim gjatë ruajtjes së kategorisë');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      label: category.label,
      description: category.description || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    if (!confirm(`Jeni të sigurt që doni të fshini kategorinë "${category?.label}"?`)) return;

    try {
      const newCategories = categories.filter(c => c.id !== categoryId);
      setCategories(newCategories);
      if (onCategoriesChange) {
        onCategoriesChange(newCategories);
      }
      alert('Kategoria u fshi me sukses!');
    } catch (error) {
      console.error('Error deleting category:', error);
      alert('Gabim gjatë fshirjes së kategorisë');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      label: '',
      description: ''
    });
    setEditingCategory(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      {!isEmbedded && (
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center">
              <Tag className="h-6 w-6 mr-2 text-blue-600" />
              Menaxhimi i Kategorive
            </h1>
            <p className="text-gray-600 mt-1">Shto, edito dhe organizo kategoritë e produkteve</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Shto Kategori</span>
          </button>
        </div>
      )}

      {isEmbedded && (
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            <Tag className="h-5 w-5 mr-2 text-blue-600" />
            Kategoritë
          </h2>
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-3 py-1.5 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center space-x-1 text-sm"
          >
            <Plus className="h-3 w-3" />
            <span>Shto</span>
          </button>
        </div>
      )}

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map(category => (
          <div key={category.id} className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <h3 className="font-semibold text-gray-900">{category.label}</h3>
              </div>
              <div className="flex space-x-1">
                <button
                  onClick={() => handleEdit(category)}
                  className="p-1 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                >
                  <Edit className="h-3 w-3" />
                </button>
                <button
                  onClick={() => handleDelete(category.id)}
                  className="p-1 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-2">{category.description}</p>
            <div className="text-xs text-gray-500">
              <span className="bg-gray-100 px-2 py-1 rounded">ID: {category.name}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Category Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  {editingCategory ? 'Edito Kategorinë' : 'Shto Kategori të Re'}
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
                    Emri i kategorisë
                  </label>
                  <input
                    type="text"
                    value={formData.label}
                    onChange={(e) => setFormData(prev => ({ ...prev, label: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="p.sh. Network, REC, etj."
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    ID automatik: {formData.label.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 20)}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Përshkrimi (opsional)
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows={3}
                    placeholder="Përshkrim i shkurtër për kategorinë"
                  />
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
                    {loading ? 'Po ruhet...' : (editingCategory ? 'Përditëso' : 'Ruaj')}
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