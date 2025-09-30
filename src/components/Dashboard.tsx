import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Plus, TrendingUp, Clock, CheckCircle } from 'lucide-react';

export default function Dashboard() {
  const [recentQuotes, setRecentQuotes] = useState([
    {
      id: '1',
      quote_number: 'OFF-20241201-001',
      client_name: 'ABC Company',
      total: 792.00,
      status: 'sent',
      created_at: '2024-12-01T10:30:00Z'
    },
    {
      id: '2',
      quote_number: 'OFF-20241130-002',
      client_name: 'XYZ Store',
      total: 108.00,
      status: 'draft',
      created_at: '2024-11-30T14:15:00Z'
    }
  ]);

  const quickStats = [
    { label: 'Ofertat e Sotme', value: '3', icon: FileText, color: 'blue' },
    { label: 'Në Pritje', value: '2', icon: Clock, color: 'yellow' },
    { label: 'Të Pranuara', value: '8', icon: CheckCircle, color: 'green' },
    { label: 'Totali Muajor', value: '€4,250', icon: TrendingUp, color: 'purple' }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-yellow-100 text-yellow-800';
      case 'sent': return 'bg-blue-100 text-blue-800';
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'draft': return 'Draft';
      case 'sent': return 'Dërguar';
      case 'accepted': return 'Pranuar';
      case 'rejected': return 'Refuzuar';
      default: return status;
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Gjenerimi i Ofertave</h1>
        <p className="text-gray-600 mt-2">Krijo oferta profesionale për klientët tuaj</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {quickStats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${
                  stat.color === 'blue' ? 'bg-blue-100' :
                  stat.color === 'yellow' ? 'bg-yellow-100' :
                  stat.color === 'green' ? 'bg-green-100' :
                  'bg-purple-100'
                }`}>
                  <Icon className={`h-6 w-6 ${
                    stat.color === 'blue' ? 'text-blue-600' :
                    stat.color === 'yellow' ? 'text-yellow-600' :
                    stat.color === 'green' ? 'text-green-600' :
                    'text-purple-600'
                  }`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Action */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl shadow-lg p-8 text-white">
        <div className="flex flex-col md:flex-row items-center justify-between">
          <div className="mb-6 md:mb-0">
            <h2 className="text-2xl font-bold mb-2">Krijo Ofertë të Re</h2>
            <p className="text-blue-100">
              Fillo duke krijuar një ofertë profesionale për klientët tuaj. 
              Zgjidh produktet, shto detajet dhe eksporto në PDF.
            </p>
          </div>
          <Link
            to="/quotes/new"
            className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold hover:bg-blue-50 transition-colors flex items-center space-x-2 shadow-lg"
          >
            <Plus className="h-5 w-5" />
            <span>Krijo Ofertë</span>
          </Link>
        </div>
      </div>

      {/* Recent Quotes */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Ofertat e Fundit</h2>
          <Link
            to="/quotes"
            className="text-blue-600 hover:text-blue-700 font-medium text-sm"
          >
            Shiko të gjitha →
          </Link>
        </div>

        {recentQuotes.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">Nuk keni oferta të krijuara ende</p>
            <Link
              to="/quotes/new"
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Krijo ofertën e parë
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {recentQuotes.map(quote => (
              <div key={quote.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center space-x-4">
                  <div className="bg-blue-100 p-2 rounded-lg">
                    <FileText className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{quote.quote_number}</h3>
                    <p className="text-sm text-gray-600">{quote.client_name}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(quote.status)}`}>
                    {getStatusLabel(quote.status)}
                  </span>
                  <span className="font-semibold text-gray-900">€{quote.total.toFixed(2)}</span>
                  <span className="text-sm text-gray-500">
                    {new Date(quote.created_at).toLocaleDateString('sq-AL')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Tips */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Këshilla të Shpejta</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-start space-x-3">
            <div className="bg-green-100 p-2 rounded-lg flex-shrink-0">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Përdor foto cilësore</h3>
              <p className="text-sm text-gray-600">Shto foto të qarta të produkteve për të rritur besueshmërinë</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="bg-blue-100 p-2 rounded-lg flex-shrink-0">
              <FileText className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Detaje të plota</h3>
              <p className="text-sm text-gray-600">Përfshi përshkrime të detajuara për çdo produkt</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}