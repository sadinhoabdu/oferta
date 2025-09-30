import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Minus, Download, Send, Image as ImageIcon, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Product, QuoteItem } from '../types';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const TAX_RATE = 0.20; // 20% TVSH

interface QuoteCreatorProps {
  currentUser?: any;
}

export default function QuoteCreator({ currentUser }: QuoteCreatorProps) {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<QuoteItem[]>([]);
  const [clientInfo, setClientInfo] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    user_type: 'installer' as 'installer' | 'client',
    type: 'installer' as 'installer' | 'client'
  });
  const [categoryDiscounts, setCategoryDiscounts] = useState({
    kamera: 0,
    nvr: 0,
    kabllo: 0,
    aksesor: 0,
    sherbim: 0
  });
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [filterSeries, setFilterSeries] = useState<string>('all');
  const [filterResolution, setFilterResolution] = useState<string>('all');
  const [filterProductType, setFilterProductType] = useState<string>('all');
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickAddForm, setQuickAddForm] = useState({
    category: 'kamera' as 'kamera' | 'nvr' | 'kabllo' | 'aksesor' | 'sherbim',
    series: '',
    resolution: '4MP',
    price_partner: '',
    price_installer: '',
    price_client: ''
  });

  const categories = [
    { value: 'all', label: 'Të gjitha' },
    { value: 'kamera', label: 'Kamera' },
    { value: 'nvr', label: 'NVR' },
    { value: 'kabllo', label: 'Kabllo' },
    { value: 'aksesor', label: 'Aksesorë' },
    { value: 'sherbim', label: 'Shërbime' }
  ];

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

  const filteredProducts = selectedCategory === 'all' 
    ? products 
    : products.filter(p => {
        const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
        const matchesSeries = filterSeries === 'all' || (p.series && p.series.toLowerCase().includes(filterSeries.toLowerCase()));
        const matchesResolution = filterResolution === 'all' || p.resolution === filterResolution;
        const matchesProductType = filterProductType === 'all' || p.product_type === filterProductType;
        
        return matchesCategory && matchesSeries && matchesResolution && matchesProductType;
      });

  // Get unique values for filters
  const availableSeries = [...new Set(products.map(p => p.series).filter(Boolean))];
  const availableResolutions = [...new Set(products.map(p => p.resolution).filter(r => r && r !== 'N/A'))];
  const availableProductTypes = [...new Set(products.map(p => p.product_type).filter(Boolean))];

  const addProduct = (product: Product) => {
    // Determine price based on client type
    let basePrice: number;
    if (clientInfo.user_type === 'installer') {
      basePrice = product.price_installer;
    } else {
      basePrice = product.price_client;
    }

    const existingItem = selectedProducts.find(item => item.product_id === product.id);
    
    if (existingItem) {
      setSelectedProducts(prev =>
        prev.map(item =>
          item.product_id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setSelectedProducts(prev => [
        ...prev,
        {
          product_id: product.id,
          quantity: 1,
          price_used: basePrice,
          original_price: basePrice,
          discount_percent: 0,
          product
        }
      ]);
    }
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeProduct(productId);
      return;
    }

    setSelectedProducts(prev =>
      prev.map(item =>
        item.product_id === productId
          ? { ...item, quantity }
          : item
      )
    );
  };

  const removeProduct = (productId: string) => {
    setSelectedProducts(prev => prev.filter(item => item.product_id !== productId));
  };

  const updateDiscount = (productId: string, discountPercent: number) => {
    setSelectedProducts(prev =>
      prev.map(item => {
        if (item.product_id === productId) {
          // Calculate discount using division: 10% discount = price / 1.1, 20% = price / 1.2
          const divisor = discountPercent > 0 ? 1 + (discountPercent / 100) : 1;
          const finalPrice = item.original_price / divisor;
          return {
            ...item,
            price_used: finalPrice,
            discount_percent: discountPercent
          };
        }
        return item;
      })
    );
  };

  useEffect(() => {
    setSelectedProducts(prev => prev.map(item => {
      if (!item.product) return item;
      
      const discount = categoryDiscounts[item.product.category] || 0;
      let basePrice: number;
      
      if (clientInfo.user_type === 'installer') {
        basePrice = item.product.price_installer;
      } else {
        basePrice = item.product.price_client;
      }
      
      const divisor = discount > 0 ? 1 + (discount / 100) : 1;
      const finalPrice = basePrice / divisor;
      
      return {
        ...item,
        original_price: basePrice,
        price_used: finalPrice,
        discount_percent: discount
      };
    }));
  }, [clientInfo.user_type, categoryDiscounts]);

  const subtotal = selectedProducts.reduce((sum, item) => sum + (item.price_used * item.quantity), 0);
  const totalDiscount = selectedProducts.reduce((sum, item) => 
    sum + ((item.original_price - item.price_used) * item.quantity), 0);
  const total = subtotal;

  const generateQuoteNumber = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `OFF-${year}${month}${day}-${random}`;
  };

  const saveQuote = async () => {
    setLoading(true);
    
    try {
      const quoteNumber = generateQuoteNumber();
      
      // In demo mode, just show success message
      alert('Oferta u ruajt me sukses!');
      navigate('/quotes');
    } catch (error) {
      console.error('Error saving quote:', error);
      alert('Gabim gjatë ruajtjes së ofertës');
    } finally {
      setLoading(false);
    }
  };

  const loadImageAsBase64 = (url: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = img.width;
        canvas.height = img.height;
        ctx?.drawImage(img, 0, 0);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => resolve(''); // Return empty string if image fails to load
      img.src = url;
    });
  };

  const generatePDF = async () => {
    setLoading(true);
    
    try {
      const pdf = new jsPDF();
      const quoteNumber = generateQuoteNumber();
      
      // Header with company info
      pdf.setFillColor(59, 130, 246); // Blue background
      pdf.rect(0, 0, 210, 35, 'F');
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(24);
      pdf.setFont(undefined, 'bold');
      pdf.text('OFERTË PROFESIONALE', 105, 20, { align: 'center' });
      
      pdf.setFontSize(12);
      pdf.setFont(undefined, 'normal');
      pdf.text(`Oferta Nr: ${quoteNumber}`, 20, 30);
      pdf.text(`Data: ${new Date().toLocaleDateString('sq-AL')}`, 150, 30);
      
      // Reset text color
      pdf.setTextColor(0, 0, 0);
      
      // Client Info Section
      let y = 50;
      pdf.setFillColor(248, 250, 252);
      pdf.rect(15, y, 180, 35, 'F');
      pdf.setDrawColor(226, 232, 240);
      pdf.rect(15, y, 180, 35);
      
      pdf.setFontSize(14);
      pdf.setFont(undefined, 'bold');
      pdf.text('TË DHËNAT E KLIENTIT', 20, y + 8);
      
      pdf.setFontSize(11);
      pdf.setFont(undefined, 'normal');
      pdf.text(`Emri: ${clientInfo.name}`, 20, y + 18);
      pdf.text(`Email: ${clientInfo.email}`, 20, y + 25);
      pdf.text(`Telefoni: ${clientInfo.phone}`, 110, y + 18);
      pdf.text(`Adresa: ${clientInfo.address}`, 110, y + 25);
      
      y += 50;
      
      // Products Section Header
      pdf.setFontSize(16);
      pdf.setFont(undefined, 'bold');
      pdf.text('PRODUKTET DHE SHËRBIMET', 20, y);
      y += 15;
      
      // Load all images first
      const imagePromises = selectedProducts.map(async (item) => {
        if (item.product?.image_url) {
          try {
            const base64 = await loadImageAsBase64(item.product.image_url);
            return { productId: item.product_id, base64 };
          } catch (error) {
            console.error('Error loading image:', error);
            return { productId: item.product_id, base64: '' };
          }
        }
        return { productId: item.product_id, base64: '' };
      });
      
      const images = await Promise.all(imagePromises);
      const imageMap = images.reduce((acc, img) => {
        acc[img.productId] = img.base64;
        return acc;
      }, {} as Record<string, string>);
      
      // Products with images
      for (const item of selectedProducts) {
        // Check if we need a new page
        if (y > 250) {
          pdf.addPage();
          y = 20;
        }
        
        // Product container
        pdf.setDrawColor(226, 232, 240);
        pdf.setFillColor(255, 255, 255);
        pdf.rect(15, y, 180, 45, 'FD');
        
        // Product image
        const base64Image = imageMap[item.product_id];
        if (base64Image) {
          try {
            pdf.addImage(base64Image, 'JPEG', 20, y + 5, 35, 35);
          } catch (error) {
            console.error('Error adding image to PDF:', error);
            // Draw placeholder if image fails
            pdf.setFillColor(240, 240, 240);
            pdf.rect(20, y + 5, 35, 35, 'F');
            pdf.setFontSize(8);
            pdf.text('FOTO', 37.5, y + 25, { align: 'center' });
          }
        } else {
          // Image placeholder
          pdf.setFillColor(240, 240, 240);
          pdf.rect(20, y + 5, 35, 35, 'F');
          pdf.setFontSize(8);
          pdf.setTextColor(128, 128, 128);
          pdf.text('FOTO', 37.5, y + 25, { align: 'center' });
          pdf.setTextColor(0, 0, 0);
        }
        
        // Product details
        const textStartX = 60;
        pdf.setFontSize(12);
        pdf.setFont(undefined, 'bold');
        pdf.text(item.product?.name || '', textStartX, y + 12);
        
        pdf.setFont(undefined, 'normal');
        pdf.setFontSize(9);
        const description = item.product?.description || '';
        const splitDescription = pdf.splitTextToSize(description, 90);
        pdf.text(splitDescription.slice(0, 2), textStartX, y + 20);
        
        // Price and quantity info
        pdf.setFontSize(10);
        pdf.text(`Sasia: ${item.quantity} copë`, textStartX, y + 32);
        pdf.text(`Çmimi: €${item.price_used.toFixed(2)}`, textStartX, y + 38);
        
        // Total for this item
        pdf.setFontSize(14);
        pdf.setFont(undefined, 'bold');
        pdf.setTextColor(59, 130, 246);
        pdf.text(`€${(item.price_used * item.quantity).toFixed(2)}`, 170, y + 25);
        pdf.setTextColor(0, 0, 0);
        
        y += 50;
      }
      
      // Totals section
      y += 10;
      pdf.setDrawColor(59, 130, 246);
      pdf.setLineWidth(1);
      pdf.line(15, y, 195, y);
      y += 15;
      
      // Totals background
      pdf.setFillColor(248, 250, 252);
      pdf.rect(120, y, 75, 35, 'F');
      pdf.setDrawColor(226, 232, 240);
      pdf.rect(120, y, 75, 35);
      
      pdf.setFont(undefined, 'normal');
      pdf.setFontSize(11);
      pdf.text(`Nëntotali: €${subtotal.toFixed(2)}`, 125, y + 10);
      
      pdf.setFontSize(14);
      pdf.setFont(undefined, 'bold');
      pdf.setTextColor(59, 130, 246);
      pdf.text(`TOTALI: €${total.toFixed(2)}`, 125, y + 18);
      pdf.setTextColor(0, 0, 0);
      
      // Notes section
      if (notes) {
        y += 50;
        pdf.setFontSize(12);
        pdf.setFont(undefined, 'bold');
        pdf.text('SHËNIME:', 20, y);
        y += 10;
        pdf.setFontSize(10);
        pdf.setFont(undefined, 'normal');
        const splitNotes = pdf.splitTextToSize(notes, 170);
        pdf.text(splitNotes, 20, y);
      }
      
      // Footer
      const pageCount = pdf.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.setTextColor(128, 128, 128);
        pdf.text(`Faqja ${i} nga ${pageCount}`, 105, 290, { align: 'center' });
        pdf.text('OfertaSystem - Sistem profesional për gjenerimin e ofertave', 105, 285, { align: 'center' });
      }
      
      pdf.save(`oferta-${quoteNumber}.pdf`);
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Gabim gjatë gjenerimit të PDF-së');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAdd = () => {
    if (!quickAddForm.series || !quickAddForm.price_partner || !quickAddForm.price_installer || !quickAddForm.price_client) {
      alert('Ju lutem plotësoni të gjitha fushat!');
      return;
    }

    const newProduct: Product = {
      id: Date.now().toString(),
      name: `${quickAddForm.category === 'kamera' ? 'Kamera' : quickAddForm.category.toUpperCase()} ${quickAddForm.series} ${quickAddForm.resolution}`,
      description: `${quickAddForm.category === 'kamera' ? 'Kamera' : quickAddForm.category} ${quickAddForm.series} me rezolucion ${quickAddForm.resolution}`,
      resolution: quickAddForm.resolution,
      product_type: quickAddForm.category === 'kamera' ? 'Fixed Camera' : 'Other',
      price_partner: parseFloat(quickAddForm.price_partner),
      price_installer: parseFloat(quickAddForm.price_installer),
      price_client: parseFloat(quickAddForm.price_client),
      category: quickAddForm.category,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    // Add to products list
    setProducts(prev => [newProduct, ...prev]);
    
    // Save to localStorage
    const savedProducts = localStorage.getItem('oferta_products');
    const existingProducts = savedProducts ? JSON.parse(savedProducts) : [];
    const updatedProducts = [newProduct, ...existingProducts];
    localStorage.setItem('oferta_products', JSON.stringify(updatedProducts));

    // Reset form and close modal
    setQuickAddForm({
      category: 'kamera',
      series: '',
      resolution: '4MP',
      price_partner: '',
      price_installer: '',
      price_client: ''
    });
    setShowQuickAdd(false);
    
    alert('Produkti u shtua me sukses!');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Krijo Ofertë të Re</h1>
        <p className="text-gray-600 mt-2">Plotëso informacionet e klientit dhe zgjidh produktet</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Client Information */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 lg:col-span-2">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">
            Të dhënat e klientit
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Lloji i përdoruesit</label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="user_type"
                    value="installer"
                    checked={clientInfo.user_type === 'installer'}
                    onChange={(e) => setClientInfo(prev => ({ ...prev, user_type: e.target.value as 'installer' | 'client' }))}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span className="ml-2 text-sm text-gray-700">🔧 Montues (çmime të ulëta)</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="user_type"
                    value="client"
                    checked={clientInfo.user_type === 'client'}
                    onChange={(e) => setClientInfo(prev => ({ ...prev, user_type: e.target.value as 'installer' | 'client' }))}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span className="ml-2 text-sm text-gray-700">👤 Klient (çmime të rregullta)</span>
                </label>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {clientInfo.user_type === 'installer' 
                  ? '💰 Po përdorni çmimet e montuesve' 
                  : '💰 Po përdorni çmimet e klientëve'}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Emri i klientit</label>
              <input
                type="text"
                value={clientInfo.name}
                onChange={(e) => setClientInfo(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Shkruani emrin e klientit"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={clientInfo.email}
                onChange={(e) => setClientInfo(prev => ({ ...prev, email: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="client@email.com"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Telefoni</label>
              <input
                type="tel"
                value={clientInfo.phone}
                onChange={(e) => setClientInfo(prev => ({ ...prev, phone: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="+383 XX XXX XXX"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Adresa</label>
              <textarea
                value={clientInfo.address}
                onChange={(e) => setClientInfo(prev => ({ ...prev, address: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                rows={3}
                placeholder="Adresa e klientit"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Shënime (opsionale)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                rows={3}
                placeholder="Shënime shtesë për ofertën"
              />
            </div>
          </div>
        </div>

        {/* Product Selection */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Zgjidh produktet</h2>
          </div>

          {/* Filtrat */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="text-sm font-medium text-gray-700 mb-3">🔍 Filtro produktet:</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Kategoria</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {categories.map(cat => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Seria</label>
                <select
                  value={filterSeries}
                  onChange={(e) => setFilterSeries(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">Të gjitha</option>
                  {availableSeries.map(series => (
                    <option key={series} value={series}>{series}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Rezolucioni</label>
                <select
                  value={filterResolution}
                  onChange={(e) => setFilterResolution(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">Të gjitha</option>
                  {availableResolutions.map(res => (
                    <option key={res} value={res}>{res}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Lloji</label>
                <select
                  value={filterProductType}
                  onChange={(e) => setFilterProductType(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">Të gjitha</option>
                  {availableProductTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="mt-3 flex items-center justify-between">
              <span className="text-sm text-gray-600">
                📊 {filteredProducts.length} produkte të gjetur
              </span>
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setFilterSeries('all');
                  setFilterResolution('all');
                  setFilterProductType('all');
                }}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                🔄 Pastro filtrat
              </button>
            </div>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredProducts.map(product => (
              <div key={product.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center space-x-4 flex-1">
                  {product.image_url ? (
                    <img 
                      src={product.image_url} 
                      alt={product.name}
                      className="w-16 h-16 object-cover rounded-lg border border-gray-200"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gray-100 rounded-lg border border-gray-200 flex items-center justify-center">
                      <ImageIcon className="h-6 w-6 text-gray-400" />
                    </div>
                  )}
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{product.name}</h3>
                    <div className="flex items-center space-x-2 mt-1">
                      {product.series && (
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                          📦 {product.series}
                        </span>
                      )}
                      {product.resolution && product.resolution !== 'N/A' && (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                          🎯 {product.resolution}
                        </span>
                      )}
                      {product.product_type && (
                        <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">
                          🔧 {product.product_type}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2">{product.description}</p>
                    <div className="mt-2">
                      <span className="text-lg font-semibold text-blue-600">
                        €{(clientInfo.user_type === 'installer' ? product.price_installer : product.price_client).toFixed(2)} për copë
                      </span>
                      {clientInfo.user_type === 'client' && (
                        <span className="text-sm text-gray-500 ml-2">
                          (Montues: €{product.price_installer.toFixed(2)})
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => addProduct(product)}
                  className="ml-4 bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          
          {filteredProducts.length === 0 && (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">🔍</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Nuk u gjetën produkte</h3>
              <p className="text-gray-600 mb-4">Provoni të ndryshoni filtrat për të gjetur produktet që kërkoni.</p>
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setFilterSeries('all');
                  setFilterResolution('all');
                  setFilterProductType('all');
                }}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                🔄 Pastro të gjitha filtrat
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Selected Products */}
      {selectedProducts.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Produktet e zgjedhura</h2>
          
          {/* Table Header */}
          <div className="grid grid-cols-7 gap-4 items-center p-4 bg-gray-100 rounded-lg mb-4 font-medium text-sm text-gray-700">
            <div>Produkti</div>
            <div className="text-center">Sasia</div>
            <div className="text-center">Çmimi Bazë</div>
            <div className="text-center">Zbritja</div>
            <div className="text-center">Çmimi Final</div>
            <div className="text-center">Totali</div>
            <div className="text-center">Veprime</div>
          </div>
          
          <div className="space-y-4">
            {selectedProducts.map(item => (
              <div key={item.product_id} className="grid grid-cols-7 gap-4 items-center p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-4 flex-1">
                  {item.product?.image_url ? (
                    <img 
                      src={item.product.image_url} 
                      alt={item.product.name}
                      className="w-10 h-10 object-cover rounded-lg border border-gray-200"
                    />
                  ) : (
                    <div className="w-10 h-10 bg-gray-200 rounded-lg border border-gray-200 flex items-center justify-center">
                      <ImageIcon className="h-4 w-4 text-gray-400" />
                    </div>
                  )}
                  <div>
                    <h3 className="font-medium text-gray-900">{item.product?.name}</h3>
                    <div className="text-sm text-gray-600">€{item.original_price.toFixed(2)} / copë</div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                    className="p-1 text-gray-500 hover:text-red-600"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  
                  <span className="w-8 text-center font-medium">{item.quantity}</span>
                  
                  <button
                    onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                    className="p-1 text-gray-500 hover:text-green-600"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                
                <div className="text-center">
                  <span className="font-medium text-gray-900">€{item.original_price.toFixed(2)}</span>
                </div>
                
                <div className="text-center">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    value={item.discount_percent}
                    onChange={(e) => updateDiscount(item.product_id, parseFloat(e.target.value) || 0)}
                    className="w-16 px-2 py-1 border border-gray-300 rounded text-sm text-center focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="0"
                  />
                  <span className="text-xs text-gray-500 ml-1">%</span>
                </div>
                
                <div className="text-center">
                  <span className="font-medium text-blue-600">€{item.price_used.toFixed(2)}</span>
                  {item.discount_percent > 0 && (
                    <div className="text-xs text-green-600">-{item.discount_percent}%</div>
                  )}
                </div>
                
                <div className="text-center">
                  <div>
                    <span className="font-semibold text-gray-900">€{(item.price_used * item.quantity).toFixed(2)}</span>
                    <div className="text-xs text-gray-500">{item.quantity} copë × €{item.price_used.toFixed(2)}</div>
                  </div>
                </div>
                
                <div className="text-center">
                  <button
                    onClick={() => removeProduct(item.product_id)}
                    className="p-1 text-gray-500 hover:text-red-600"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="border-t border-gray-200 mt-6 pt-6 space-y-2">
            {totalDiscount > 0 && (
              <div className="flex justify-between text-sm text-green-600">
                <span>Zbritja totale:</span>
                <span>-€{totalDiscount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm text-gray-600">
              <span>Nëntotali:</span>
              <span>€{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-gray-900">
              <span>TOTALI:</span>
              <span>€{total.toFixed(2)}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 mt-6">
            <button
              onClick={saveQuote}
              disabled={loading || !clientInfo.name || selectedProducts.length === 0}
              className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
            >
              <Send className="h-4 w-4 mr-2" />
              {loading ? 'Po ruhet...' : 'Ruaj Ofertën'}
            </button>
            
            <button
              onClick={generatePDF}
              disabled={selectedProducts.length === 0 || loading}
              className="flex-1 bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
            >
              <Download className="h-4 w-4 mr-2" />
              {loading ? 'Po gjenerohet...' : 'Shkarko PDF'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}