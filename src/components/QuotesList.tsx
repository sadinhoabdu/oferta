import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Download, Send, Eye, Edit, Trash2, Filter, Plus, Image as ImageIcon } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Quote } from '../types';
import jsPDF from 'jspdf';

export default function QuotesList() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const statusOptions = [
    { value: 'all', label: 'Të gjitha', color: 'gray' },
    { value: 'draft', label: 'Draft', color: 'yellow' },
    { value: 'sent', label: 'Dërguar', color: 'blue' },
    { value: 'accepted', label: 'Pranuar', color: 'green' },
    { value: 'rejected', label: 'Refuzuar', color: 'red' }
  ];

  useEffect(() => {
    loadQuotes();
  }, []);

  const loadQuotes = async () => {
    // Mock data for demo with more realistic quotes
    const mockQuotes: Quote[] = [
      {
        id: '1',
        quote_number: 'OFF-20241201-001',
        client_name: 'ABC Company',
        client_email: 'info@abccompany.com',
        client_phone: '+383 44 123 456',
        client_address: 'Prishtinë, Kosovë',
        items: [
          {
            product_id: '1',
            quantity: 4,
            price_used: 75.00,
            original_price: 85.00,
            discount_percent: 12,
            product: {
              id: '1',
              name: 'Kamera IP 4MP Hikvision',
              description: 'Kamera e jashtme me rezolucion 4MP',
              price_installer: 75.00,
              price_client: 85.00,
              category: 'kamera',
              image_url: 'https://images.pexels.com/photos/430208/pexels-photo-430208.jpeg?auto=compress&cs=tinysrgb&w=400',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }
          },
          {
            product_id: '2',
            quantity: 1,
            price_used: 300.00,
            original_price: 320.00,
            discount_percent: 6,
            product: {
              id: '2',
              name: 'NVR 8 Kanale Dahua',
              description: 'Network Video Recorder për 8 kamera',
              price_installer: 300.00,
              price_client: 320.00,
              category: 'nvr',
              image_url: 'https://images.pexels.com/photos/442150/pexels-photo-442150.jpeg?auto=compress&cs=tinysrgb&w=400',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }
          }
        ],
        category_discounts: {
          kamera: 12,
          nvr: 6,
          kabllo: 0,
          aksesor: 0,
          sherbim: 0
        },
        subtotal: 600.00,
        total_discount: 60.00,
        tax: 120.00,
        total: 720.00,
        notes: 'Instalimi përfshihet në çmim',
        status: 'sent',
        user_id: 'demo-user-123',
        created_at: '2024-12-01T10:30:00Z',
        updated_at: '2024-12-01T10:30:00Z'
      },
      {
        id: '2',
        quote_number: 'OFF-20241130-002',
        client_name: 'XYZ Store',
        client_email: 'contact@xyzstore.com',
        client_phone: '+383 45 987 654',
        client_address: 'Prizren, Kosovë',
        items: [
          {
            product_id: '3',
            quantity: 2,
            price_used: 45.00,
            original_price: 45.00,
            discount_percent: 0,
            product: {
              id: '3',
              name: 'Kabllo UTP Cat6 Premium',
              description: 'Kabllo UTP Cat6 për rrjet',
              price_installer: 40.00,
              price_client: 45.00,
              category: 'kabllo',
              image_url: 'https://images.pexels.com/photos/159304/network-cable-ethernet-computer-159304.jpeg?auto=compress&cs=tinysrgb&w=400',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }
          }
        ],
        category_discounts: {
          kamera: 0,
          nvr: 0,
          kabllo: 0,
          aksesor: 0,
          sherbim: 0
        },
        subtotal: 90.00,
        total_discount: 0.00,
        tax: 18.00,
        total: 108.00,
        status: 'draft',
        user_id: 'demo-user-123',
        created_at: '2024-11-30T14:15:00Z',
        updated_at: '2024-11-30T14:15:00Z'
      },
      {
        id: '3',
        quote_number: 'OFF-20241129-003',
        client_name: 'Tech Solutions',
        client_email: 'info@techsolutions.com',
        client_phone: '+383 49 555 777',
        client_address: 'Pejë, Kosovë',
        items: [
          {
            product_id: '1',
            quantity: 8,
            price_used: 65.00,
            original_price: 65.00,
            discount_percent: 0,
            product: {
              id: '1',
              name: 'Kamera IP 4MP Hikvision',
              description: 'Kamera e jashtme me rezolucion 4MP',
              price_installer: 75.00,
              price_client: 85.00,
              category: 'kamera',
              image_url: 'https://images.pexels.com/photos/430208/pexels-photo-430208.jpeg?auto=compress&cs=tinysrgb&w=400',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }
          },
          {
            product_id: '4',
            quantity: 8,
            price_used: 20.00,
            original_price: 20.00,
            discount_percent: 0,
            product: {
              id: '4',
              name: 'Montimi dhe Konfigurimi',
              description: 'Shërbim profesional për montimin',
              price_installer: 22.00,
              price_client: 25.00,
              category: 'sherbim',
              image_url: 'https://images.pexels.com/photos/5691659/pexels-photo-5691659.jpeg?auto=compress&cs=tinysrgb&w=400',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }
          }
        ],
        category_discounts: {
          kamera: 0,
          nvr: 0,
          kabllo: 0,
          aksesor: 0,
          sherbim: 0
        },
        subtotal: 680.00,
        total_discount: 0.00,
        tax: 136.00,
        total: 816.00,
        status: 'accepted',
        user_id: 'demo-user-123',
        created_at: '2024-11-29T09:45:00Z',
        updated_at: '2024-11-29T09:45:00Z'
      }
    ];

    setQuotes(mockQuotes);
    setLoading(false);
    return;
  };

  const filteredQuotes = quotes.filter(quote => {
    const matchesStatus = statusFilter === 'all' || quote.status === statusFilter;
    const matchesSearch = quote.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         quote.quote_number.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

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
      img.onerror = () => resolve('');
      img.src = url;
    });
  };

  const generatePDF = async (quote: Quote) => {
    try {
      const pdf = new jsPDF();
      
      // Header with company info
      pdf.setFillColor(59, 130, 246);
      pdf.rect(0, 0, 210, 35, 'F');
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(24);
      pdf.setFont(undefined, 'bold');
      pdf.text('OFERTË PROFESIONALE', 105, 20, { align: 'center' });
      
      pdf.setFontSize(12);
      pdf.setFont(undefined, 'normal');
      pdf.text(`Oferta Nr: ${quote.quote_number}`, 20, 30);
      pdf.text(`Data: ${new Date(quote.created_at).toLocaleDateString('sq-AL')}`, 150, 30);
      
      pdf.setTextColor(0, 0, 0);
      
      // Client Info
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
      pdf.text(`Emri: ${quote.client_name}`, 20, y + 18);
      pdf.text(`Email: ${quote.client_email}`, 20, y + 25);
      pdf.text(`Telefoni: ${quote.client_phone}`, 110, y + 18);
      pdf.text(`Adresa: ${quote.client_address}`, 110, y + 25);
      
      y += 50;
      
      // Products Section
      pdf.setFontSize(16);
      pdf.setFont(undefined, 'bold');
      pdf.text('PRODUKTET DHE SHËRBIMET', 20, y);
      y += 15;
      
      // Load images
      const imagePromises = quote.items.map(async (item) => {
        if (item.product?.image_url) {
          try {
            const base64 = await loadImageAsBase64(item.product.image_url);
            return { productId: item.product_id, base64 };
          } catch (error) {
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
      for (const item of quote.items) {
        if (y > 250) {
          pdf.addPage();
          y = 20;
        }
        
        pdf.setDrawColor(226, 232, 240);
        pdf.setFillColor(255, 255, 255);
        pdf.rect(15, y, 180, 45, 'FD');
        
        const base64Image = imageMap[item.product_id];
        if (base64Image) {
          try {
            pdf.addImage(base64Image, 'JPEG', 20, y + 5, 35, 35);
          } catch (error) {
            pdf.setFillColor(240, 240, 240);
            pdf.rect(20, y + 5, 35, 35, 'F');
            pdf.setFontSize(8);
            pdf.text('FOTO', 37.5, y + 25, { align: 'center' });
          }
        } else {
          pdf.setFillColor(240, 240, 240);
          pdf.rect(20, y + 5, 35, 35, 'F');
          pdf.setFontSize(8);
          pdf.setTextColor(128, 128, 128);
          pdf.text('FOTO', 37.5, y + 25, { align: 'center' });
          pdf.setTextColor(0, 0, 0);
        }
        
        const textStartX = 60;
        pdf.setFontSize(12);
        pdf.setFont(undefined, 'bold');
        pdf.text(item.product?.name || '', textStartX, y + 12);
        
        pdf.setFont(undefined, 'normal');
        pdf.setFontSize(9);
        const description = item.product?.description || '';
        const splitDescription = pdf.splitTextToSize(description, 90);
        pdf.text(splitDescription.slice(0, 2), textStartX, y + 20);
        
        pdf.setFontSize(10);
        pdf.text(`Sasia: ${item.quantity} copë`, textStartX, y + 32);
        pdf.text(`Çmimi: €${item.price_used.toFixed(2)}`, textStartX, y + 38);
        
        pdf.setFontSize(14);
        pdf.setFont(undefined, 'bold');
        pdf.setTextColor(59, 130, 246);
        pdf.text(`€${(item.price_used * item.quantity).toFixed(2)}`, 170, y + 25);
        pdf.setTextColor(0, 0, 0);
        
        y += 50;
      }
      
      // Totals
      y += 10;
      pdf.setDrawColor(59, 130, 246);
      pdf.setLineWidth(1);
      pdf.line(15, y, 195, y);
      y += 15;
      
      pdf.setFillColor(248, 250, 252);
      pdf.rect(120, y, 75, 35, 'F');
      pdf.setDrawColor(226, 232, 240);
      pdf.rect(120, y, 75, 35);
      
      pdf.setFont(undefined, 'normal');
      pdf.setFontSize(11);
      pdf.text(`Nëntotali: €${quote.subtotal.toFixed(2)}`, 125, y + 10);
      pdf.text(`TVSH (20%): €${quote.tax.toFixed(2)}`, 125, y + 18);
      
      pdf.setFontSize(14);
      pdf.setFont(undefined, 'bold');
      pdf.setTextColor(59, 130, 246);
      pdf.text(`TOTALI: €${quote.total.toFixed(2)}`, 125, y + 28);
      pdf.setTextColor(0, 0, 0);
      
      if (quote.notes) {
        y += 50;
        pdf.setFontSize(12);
        pdf.setFont(undefined, 'bold');
        pdf.text('SHËNIME:', 20, y);
        y += 10;
        pdf.setFontSize(10);
        pdf.setFont(undefined, 'normal');
        const splitNotes = pdf.splitTextToSize(quote.notes, 170);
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
      
      pdf.save(`${quote.quote_number}.pdf`);
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Gabim gjatë gjenerimit të PDF-së');
    }
  };

  const deleteQuote = async (quoteId: string) => {
    if (!confirm('Jeni të sigurt që doni të fshini këtë ofertë?')) return;

    try {
      setQuotes(prev => prev.filter(q => q.id !== quoteId));
      alert('Oferta u fshi me sukses!');
    } catch (error) {
      console.error('Error deleting quote:', error);
      alert('Gabim gjatë fshirjes së ofertës');
    }
  };

  const getStatusColor = (status: string) => {
    const statusOption = statusOptions.find(s => s.value === status);
    return statusOption?.color || 'gray';
  };

  const getStatusBadgeClasses = (color: string) => {
    const colorClasses = {
      gray: 'bg-gray-100 text-gray-800',
      yellow: 'bg-yellow-100 text-yellow-800',
      blue: 'bg-blue-100 text-blue-800',
      green: 'bg-green-100 text-green-800',
      red: 'bg-red-100 text-red-800'
    };
    return colorClasses[color as keyof typeof colorClasses] || colorClasses.gray;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Ofertat</h1>
          <p className="text-gray-600 mt-2">Menaxho dhe eksporto ofertat tuaja</p>
        </div>
        <Link
          to="/quotes/new"
          className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <Plus className="h-5 w-5" />
          <span>Ofertë e Re</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Kërko sipas emrit të klientit ose numrit të ofertës..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="flex items-center space-x-4">
            <Filter className="h-5 w-5 text-gray-500" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {statusOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Quotes List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {filteredQuotes.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Nuk ka oferta</h3>
            <p className="text-gray-600 mb-6">Filloni duke krijuar ofertën tuaj të parë.</p>
            <Link
              to="/quotes/new"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors inline-flex items-center space-x-2"
            >
              <Plus className="h-5 w-5" />
              <span>Krijo Ofertë</span>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Oferta
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Klienti
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Produktet
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Totali
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Statusi
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Data
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Veprime
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredQuotes.map(quote => (
                  <tr key={quote.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <FileText className="h-5 w-5 text-gray-400 mr-3" />
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {quote.quote_number}
                          </div>
                          <div className="text-sm text-gray-500">
                            {quote.items.length} produkte
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {quote.client_name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {quote.client_email}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex -space-x-2">
                        {quote.items.slice(0, 3).map((item, index) => (
                          <div key={index} className="relative">
                            {item.product?.image_url ? (
                              <img
                                src={item.product.image_url}
                                alt={item.product.name}
                                className="w-8 h-8 rounded-full border-2 border-white object-cover"
                                title={item.product.name}
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full border-2 border-white bg-gray-200 flex items-center justify-center">
                                <ImageIcon className="h-3 w-3 text-gray-400" />
                              </div>
                            )}
                          </div>
                        ))}
                        {quote.items.length > 3 && (
                          <div className="w-8 h-8 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-xs font-medium text-gray-600">
                            +{quote.items.length - 3}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        €{quote.total.toFixed(2)}
                      </div>
                      {quote.total_discount > 0 && (
                        <div className="text-sm text-green-600">
                          -€{quote.total_discount.toFixed(2)} zbritje
                        </div>
                      )}
                      <div className="text-sm text-gray-500">
                        +€{quote.tax.toFixed(2)} TVSH
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeClasses(getStatusColor(quote.status))}`}>
                        {statusOptions.find(s => s.value === quote.status)?.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(quote.created_at).toLocaleDateString('sq-AL')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => generatePDF(quote)}
                          className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Shkarko PDF"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => deleteQuote(quote.id)}
                          className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Fshi"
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
        )}
      </div>
    </div>
  );
}