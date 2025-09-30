import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, X, Package, Upload, Download, Search, Filter } from 'lucide-react';
import { Product } from '../types';

interface ProductManagerProps {
  isEmbedded?: boolean;
}

export default function ProductManager({ isEmbedded = false }: ProductManagerProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [importData, setImportData] = useState('');

  const [formData, setFormData] = useState({
    lines: '',
    series: '',
    model: '',
    name: '',
    description: '',
    features: '',
    resolution: '2MP' as '2MP' | '3MP' | '4MP' | '5MP' | '6MP' | '8MP' | 'N/A',
    product_type: 'Fixed Camera' as 'Fixed Camera' | 'Dome Camera' | 'PTZ Camera' | 'NVR' | 'DVR' | 'Switch' | 'Cable' | 'Accessory' | 'Service' | 'Other',
    channels: 0,
    poe_ports: 0,
    cable_length: 0,
    ir_distance: 0,
    housing_type: 'Indoor' as 'Indoor' | 'Outdoor' | 'Indoor/Outdoor',
    power_consumption: 0,
    price_installer: '',
    price_client: '',
    category: 'kamera' as 'kamera' | 'nvr' | 'kabllo' | 'aksesor' | 'sherbim',
    image_url: ''
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = () => {
    // Ngarko produktet nga localStorage
    const savedProducts = localStorage.getItem('oferta_products');
    if (savedProducts) {
      try {
        const parsedProducts = JSON.parse(savedProducts);
        setProducts(parsedProducts);
      } catch (error) {
        console.error('Error parsing saved products:', error);
        setProducts([]);
      }
    } else {
      setProducts([]);
    }
  };

  const clearAllProducts = () => {
    if (confirm('Jeni të sigurt që doni të fshini TË GJITHA produktet? Ky veprim nuk mund të kthehet!')) {
      setProducts([]);
      localStorage.removeItem('oferta_products');
      alert('Të gjitha produktet u fshinë me sukses!');
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleImport = () => {
    if (!importData.trim()) {
      alert('Ju lutem shtoni të dhënat për import!');
      return;
    }

    try {
      const lines = importData.trim().split('\n');
      const newProducts: Product[] = [];

      lines.forEach((line, index) => {
        const parts = line.split(',').map(part => part.trim());
        
        if (parts.length >= 4) {
          const [series, model, features, priceInstaller, priceClient] = parts;
          
          // Auto-detect resolution
          let resolution: '2MP' | '3MP' | '4MP' | '5MP' | '6MP' | '8MP' | 'N/A' = 'N/A';
          if (model.includes('C32')) resolution = '2MP';
          else if (model.includes('C363')) resolution = '3MP';
          else if (model.includes('C34')) resolution = '4MP';
          else if (model.includes('C35')) resolution = '5MP';
          else if (model.includes('C36')) resolution = '6MP';
          else if (model.includes('C38')) resolution = '8MP';

          const product: Product = {
            id: `imported-${Date.now()}-${index}`,
            lines: 'IP Cameras',
            series: series,
            model: model,
            name: `Tiandy ${series} ${model} ${resolution}`,
            description: `Kamera Tiandy ${series} ${model} me rezolucion ${resolution}`,
            features: features,
            resolution: resolution,
            product_type: 'Fixed Camera',
            housing_type: 'Outdoor',
            price_installer: parseFloat(priceInstaller) || 0,
            price_client: parseFloat(priceClient) || 0,
            category: 'kamera',
            image_url: 'https://images.pexels.com/photos/430208/pexels-photo-430208.jpeg?auto=compress&cs=tinysrgb&w=400',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };

          newProducts.push(product);
        }
      });

      if (newProducts.length > 0) {
        const updatedProducts = [...products, ...newProducts];
        setProducts(updatedProducts);
        localStorage.setItem('oferta_products', JSON.stringify(updatedProducts));
        alert(`${newProducts.length} produkte u importuan me sukses!`);
        setImportData('');
        setShowImportModal(false);
      } else {
        alert('Nuk u gjetën produkte të vlefshme për import!');
      }
    } catch (error) {
      console.error('Error importing products:', error);
      alert('Gabim gjatë importit të produkteve!');
    }
  };

  const exportProducts = () => {
    if (products.length === 0) {
      alert('Nuk ka produkte për eksport!');
      return;
    }

    const csvContent = [
      'Series,Model,Features,Çmimi_Montues,Çmimi_Klient',
      ...products.map(p => `${p.series || ''},${p.model || ''},${p.features || ''},${p.price_installer},${p.price_client}`)
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'produktet.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const nextStep = () => {
    if (currentStep < 2) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const productName = formData.name || `${formData.series} ${formData.model}`;
      
      const newProduct: Product = {
        id: editingProduct?.id || Date.now().toString(),
        lines: formData.lines,
        series: formData.series,
        model: formData.model,
        name: productName,
        description: formData.description,
        features: formData.features,
        resolution: formData.resolution,
        product_type: formData.product_type,
        channels: formData.channels,
        poe_ports: formData.poe_ports,
        cable_length: formData.cable_length,
        ir_distance: formData.ir_distance,
        housing_type: formData.housing_type,
        power_consumption: formData.power_consumption,
        price_installer: parseFloat(formData.price_installer),
        price_client: parseFloat(formData.price_client),
        category: formData.category,
        image_url: formData.image_url,
        created_at: editingProduct?.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      let updatedProducts;
      if (editingProduct) {
        updatedProducts = products.map(p => p.id === editingProduct.id ? newProduct : p);
        alert('Produkti u përditësua me sukses!');
      } else {
        updatedProducts = [newProduct, ...products];
        alert('Produkti u shtua me sukses!');
      }

      setProducts(updatedProducts);
      localStorage.setItem('oferta_products', JSON.stringify(updatedProducts));
      resetForm();
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Gabim gjatë ruajtjes së produktit');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      lines: product.lines || '',
      series: product.series || '',
      model: product.model || '',
      name: product.name,
      description: product.description,
      features: product.features || '',
      resolution: product.resolution || 'N/A',
      product_type: product.product_type || 'Other',
      channels: product.channels || 0,
      poe_ports: product.poe_ports || 0,
      cable_length: product.cable_length || 0,
      ir_distance: product.ir_distance || 0,
      housing_type: product.housing_type || 'Indoor',
      power_consumption: product.power_consumption || 0,
      price_installer: product.price_installer.toString(),
      price_client: product.price_client.toString(),
      category: product.category,
      image_url: product.image_url || ''
    });
    setCurrentStep(1);
    setShowForm(true);
  };

  const handleDelete = async (productId: string) => {
    if (!confirm('Jeni të sigurt që doni të fshini këtë produkt?')) return;

    try {
      const updatedProducts = products.filter(p => p.id !== productId);
      setProducts(updatedProducts);
      localStorage.setItem('oferta_products', JSON.stringify(updatedProducts));
      alert('Produkti u fshi me sukses!');
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Gabim gjatë fshirjes së produktit');
    }
  };

  const resetForm = () => {
    setFormData({
      lines: '',
      series: '',
      model: '',
      name: '',
      description: '',
      features: '',
      resolution: '2MP',
      product_type: 'Fixed Camera',
      channels: 0,
      poe_ports: 0,
      cable_length: 0,
      ir_distance: 0,
      housing_type: 'Indoor',
      power_consumption: 0,
      price_installer: '',
      price_client: '',
      category: 'kamera',
      image_url: ''
    });
    setEditingProduct(null);
    setCurrentStep(1);
    setShowForm(false);
  };

  return (
    <div className="space-y-8">
      {!isEmbedded && (
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center">
              <Package className="h-6 w-6 mr-2 text-blue-600" />
              Menaxhimi i Produkteve
            </h1>
            <p className="text-gray-600 mt-1">Shto, edito dhe organizo produktet tuaja</p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={clearAllProducts}
              className="bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors flex items-center space-x-2"
            >
              <Trash2 className="h-4 w-4" />
              <span>Fshi të gjitha</span>
            </button>
            <button
              onClick={() => setShowImportModal(true)}
              className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center space-x-2"
            >
              <Upload className="h-4 w-4" />
              <span>Import Excel/CSV</span>
            </button>
            <button
              onClick={exportProducts}
              className="bg-gray-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-700 transition-colors flex items-center space-x-2"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Shto Produkt</span>
            </button>
          </div>
        </div>
      )}

      {isEmbedded && (
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            <Package className="h-5 w-5 mr-2 text-blue-600" />
            Produktet
          </h2>
          <div className="flex space-x-2">
            <button
              onClick={clearAllProducts}
              className="bg-red-600 text-white px-3 py-1.5 rounded-lg font-medium hover:bg-red-700 transition-colors flex items-center space-x-1 text-sm"
            >
              <Trash2 className="h-3 w-3" />
              <span>Fshi të gjitha</span>
            </button>
            <button
              onClick={() => setShowImportModal(true)}
              className="bg-green-600 text-white px-3 py-1.5 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center space-x-1 text-sm"
            >
              <Upload className="h-3 w-3" />
              <span>Import</span>
            </button>
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 text-white px-3 py-1.5 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center space-x-1 text-sm"
            >
              <Plus className="h-3 w-3" />
              <span>Shto</span>
            </button>
          </div>
        </div>
      )}

      {/* Search and Filter */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Kërko produktet..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">Të gjitha</option>
              <option value="kamera">Kamera</option>
              <option value="nvr">NVR</option>
              <option value="kabllo">Kabllo</option>
              <option value="aksesor">Aksesorë</option>
              <option value="sherbim">Shërbime</option>
            </select>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map(product => (
          <div key={product.id} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1">{product.name}</h3>
                <div className="flex items-center space-x-2 mb-2">
                  {product.series && (
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                      {product.series}
                    </span>
                  )}
                  {product.resolution && product.resolution !== 'N/A' && (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                      {product.resolution}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Montues:</span>
                    <span className="font-medium text-blue-600">€{product.price_installer.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Klient:</span>
                    <span className="font-medium text-green-600">€{product.price_client.toFixed(2)}</span>
                  </div>
                </div>
              </div>
              <div className="flex space-x-1 ml-4">
                <button
                  onClick={() => handleEdit(product)}
                  className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(product.id)}
                  className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Nuk ka produkte</h3>
          <p className="text-gray-600 mb-6">Filloni duke shtuar produktin tuaj të parë ose importoni nga Excel.</p>
          <div className="flex justify-center space-x-4">
            <button
              onClick={() => setShowImportModal(true)}
              className="bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center space-x-2"
            >
              <Upload className="h-5 w-5" />
              <span>Import Excel/CSV</span>
            </button>
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <Plus className="h-5 w-5" />
              <span>Shto Produkt</span>
            </button>
          </div>
        </div>
      )}

      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Import Produktet nga Excel/CSV</h2>
                <button
                  onClick={() => setShowImportModal(false)}
                  className="p-2 text-gray-500 hover:text-gray-700 rounded-lg"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-medium text-blue-900 mb-2">Format i të dhënave:</h3>
                  <p className="text-sm text-blue-800 mb-2">
                    Kopjoni të dhënat nga Excel në këtë format (një rresht për produkt):
                  </p>
                  <code className="text-xs bg-blue-100 text-blue-900 p-2 rounded block">
                    Series,Model,Features,Çmimi_Montues,Çmimi_Klient
                  </code>
                  <div className="mt-2 text-xs text-blue-700">
                    <p><strong>Shembull:</strong></p>
                    <code className="bg-blue-100 p-1 rounded">AK2,TC-C321N,Plastic Housing Up to 1920x1080@30fps,12.01,24.02</code>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ngjit të dhënat nga Excel:
                  </label>
                  <textarea
                    value={importData}
                    onChange={(e) => setImportData(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows={10}
                    placeholder="AK2,TC-C321N,Plastic Housing Up to 1920x1080@30fps,12.01,24.02&#10;S+265,TC-C321N,Metal+Plastic Housing Up to 1920x1080@30fps,14.89,29.79"
                  />
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <h4 className="font-medium text-yellow-900 mb-2">Automatike:</h4>
                  <ul className="text-sm text-yellow-800 space-y-1">
                    <li>• <strong>Rezolucioni:</strong> C32→2MP, C363→3MP, C34→4MP</li>
                    <li>• <strong>Emri:</strong> "Tiandy [Series] [Model] [Resolution]"</li>
                    <li>• <strong>Kategoria:</strong> Automatikisht "kamera"</li>
                    <li>• <strong>Foto:</strong> Foto standarde për kamera</li>
                  </ul>
                </div>

                <div className="flex space-x-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowImportModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Anulo
                  </button>
                  <button
                    onClick={handleImport}
                    className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Import Produktet
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Product Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    {editingProduct ? 'Edito Produktin' : 'Shto Produkt të Ri'}
                  </h2>
                  <div className="flex items-center mt-2">
                    <div className={`w-8 h-1 rounded-full mr-2 ${currentStep >= 1 ? 'bg-blue-600' : 'bg-gray-300'}`}></div>
                    <span className={`text-sm mr-4 ${currentStep >= 1 ? 'text-blue-600' : 'text-gray-500'}`}>Informata Bazë</span>
                    <div className={`w-8 h-1 rounded-full mr-2 ${currentStep >= 2 ? 'bg-blue-600' : 'bg-gray-300'}`}></div>
                    <span className={`text-sm ${currentStep >= 2 ? 'text-blue-600' : 'text-gray-500'}`}>Specifikime & Çmimet</span>
                  </div>
                </div>
                <button
                  onClick={resetForm}
                  className="p-2 text-gray-500 hover:text-gray-700 rounded-lg"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                {currentStep === 1 && (
                  <div className="space-y-6">
                    <h3 className="text-lg font-medium text-gray-900 border-b border-gray-200 pb-2">
                      Hapi 1: Informata Bazë
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Lines *
                        </label>
                        <input
                          type="text"
                          value={formData.lines}
                          onChange={(e) => setFormData(prev => ({ ...prev, lines: e.target.value }))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="IP Cameras, NVR, etj."
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Series *
                        </label>
                        <input
                          type="text"
                          value={formData.series}
                          onChange={(e) => setFormData(prev => ({ ...prev, series: e.target.value }))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="AK2, S+265, etj."
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Model *
                        </label>
                        <input
                          type="text"
                          value={formData.model}
                          onChange={(e) => setFormData(prev => ({ ...prev, model: e.target.value }))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="TC-C321N, etj."
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Emri i produktit
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Automatikisht: [Series] [Model]"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Përshkrimi
                      </label>
                      <textarea
                        value={formData.description}
                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        rows={3}
                        placeholder="Përshkrim i shkurtër i produktit"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Features (detaje teknike)
                      </label>
                      <textarea
                        value={formData.features}
                        onChange={(e) => setFormData(prev => ({ ...prev, features: e.target.value }))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        rows={4}
                        placeholder="Plastic Housing, Up to 1920x1080@30fps, S+265/H.265/H.264..."
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Kategoria *
                        </label>
                        <select
                          value={formData.category}
                          onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as any }))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          required
                        >
                          <option value="kamera">Kamera</option>
                          <option value="nvr">NVR</option>
                          <option value="kabllo">Kabllo</option>
                          <option value="aksesor">Aksesorë</option>
                          <option value="sherbim">Shërbime</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          URL e fotos (opsionale)
                        </label>
                        <input
                          type="url"
                          value={formData.image_url}
                          onChange={(e) => setFormData(prev => ({ ...prev, image_url: e.target.value }))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="https://example.com/image.jpg"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-4">
                      <button
                        type="button"
                        onClick={nextStep}
                        className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Vazhdo →
                      </button>
                    </div>
                  </div>
                )}

                {currentStep === 2 && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-medium text-gray-900 border-b border-gray-200 pb-2 flex-1">
                        Hapi 2: Specifikime & Çmimet
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Rezolucioni</label>
                        <select
                          value={formData.resolution}
                          onChange={(e) => setFormData(prev => ({ ...prev, resolution: e.target.value as any }))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="N/A">N/A</option>
                          <option value="2MP">2MP</option>
                          <option value="3MP">3MP</option>
                          <option value="4MP">4MP</option>
                          <option value="5MP">5MP</option>
                          <option value="6MP">6MP</option>
                          <option value="8MP">8MP</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Lloji i Produktit</label>
                        <select
                          value={formData.product_type}
                          onChange={(e) => setFormData(prev => ({ ...prev, product_type: e.target.value as any }))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="Fixed Camera">Fixed Camera</option>
                          <option value="Dome Camera">Dome Camera</option>
                          <option value="PTZ Camera">PTZ Camera</option>
                          <option value="NVR">NVR</option>
                          <option value="DVR">DVR</option>
                          <option value="Switch">Switch</option>
                          <option value="Cable">Cable</option>
                          <option value="Accessory">Accessory</option>
                          <option value="Service">Service</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Kanalet (NVR/DVR)</label>
                        <input
                          type="number"
                          min="0"
                          value={formData.channels}
                          onChange={(e) => setFormData(prev => ({ ...prev, channels: parseInt(e.target.value) || 0 }))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">PoE Porte</label>
                        <input
                          type="number"
                          min="0"
                          value={formData.poe_ports}
                          onChange={(e) => setFormData(prev => ({ ...prev, poe_ports: parseInt(e.target.value) || 0 }))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">IR Distanca (m)</label>
                        <input
                          type="number"
                          min="0"
                          value={formData.ir_distance}
                          onChange={(e) => setFormData(prev => ({ ...prev, ir_distance: parseInt(e.target.value) || 0 }))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Gjatësia Kabllo (m)</label>
                        <input
                          type="number"
                          min="0"
                          value={formData.cable_length}
                          onChange={(e) => setFormData(prev => ({ ...prev, cable_length: parseInt(e.target.value) || 0 }))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Konsumi (W)</label>
                        <input
                          type="number"
                          min="0"
                          value={formData.power_consumption}
                          onChange={(e) => setFormData(prev => ({ ...prev, power_consumption: parseInt(e.target.value) || 0 }))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Lloji i Përdorimit</label>
                        <select
                          value={formData.housing_type}
                          onChange={(e) => setFormData(prev => ({ ...prev, housing_type: e.target.value as any }))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="Indoor">Indoor</option>
                          <option value="Outdoor">Outdoor</option>
                          <option value="Indoor/Outdoor">Indoor/Outdoor</option>
                        </select>
                      </div>
                    </div>

                    <div className="border-t border-gray-200 pt-6">
                      <h4 className="text-md font-medium text-gray-900 mb-4">Çmimet</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Çmimi Montues (€) *
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={formData.price_installer}
                            onChange={(e) => setFormData(prev => ({ ...prev, price_installer: e.target.value }))}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="0.00"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Çmimi Klient (€) *
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={formData.price_client}
                            onChange={(e) => setFormData(prev => ({ ...prev, price_client: e.target.value }))}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="0.00"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between pt-4">
                      <button
                        type="button"
                        onClick={prevStep}
                        className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        ← Kthehu
                      </button>
                      <div className="flex space-x-4">
                        <button
                          type="button"
                          onClick={resetForm}
                          className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          Anulo
                        </button>
                        <button
                          type="submit"
                          disabled={loading}
                          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                        >
                          {loading ? 'Po ruhet...' : (editingProduct ? 'Përditëso' : 'Ruaj')}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}