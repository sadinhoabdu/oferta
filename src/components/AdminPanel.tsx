import React, { useState } from 'react';
import { Settings, Users, BarChart3, TrendingUp, FileText, CheckCircle, Clock, Package } from 'lucide-react';
import UserManager from './UserManager';
import CategoryManager from './CategoryManager';

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState<'users' | 'stats' | 'categories'>('users');

  const tabs = [
    { id: 'users', label: 'Përdoruesit', icon: Users },
    { id: 'stats', label: 'Statistikat', icon: BarChart3 },
    { id: 'categories', label: 'Kategoritë', icon: Package }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center">
          <Settings className="h-8 w-8 mr-3 text-blue-600" />
          Panel Administrativ
        </h1>
        <p className="text-gray-600 mt-2">Menaxho përdoruesit dhe statistikat e sistemit</p>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'users' && <UserManager isEmbedded={true} />}
          {activeTab === 'stats' && <AdminStats />}
          {activeTab === 'categories' && <CategoryManager isEmbedded={true} />}
        </div>
      </div>
    </div>
  );
}

function AdminStats() {
  const stats = [
    { 
      label: 'Ofertat Totale', 
      value: '24', 
      change: '+12%', 
      color: 'blue',
      icon: FileText,
      description: 'Ofertat e krijuara këtë muaj'
    },
    { 
      label: 'Produktet Aktive', 
      value: '42', 
      change: '+5%', 
      color: 'green',
      icon: Package,
      description: 'Produkte në katalog'
    },
    { 
      label: 'Përdoruesit', 
      value: '8', 
      change: '+2', 
      color: 'purple',
      icon: Users,
      description: 'Përdorues të regjistruar'
    },
    { 
      label: 'Të Ardhurat', 
      value: '€18,450', 
      change: '+23%', 
      color: 'orange',
      icon: TrendingUp,
      description: 'Totali i ofertave të pranuara'
    }
  ];

  const recentActivity = [
    {
      action: 'Ofertë e re nga ABC Company',
      time: '2 orë më parë',
      type: 'quote',
      status: 'success'
    },
    {
      action: 'Produkt i ri: Kamera IP 8MP',
      time: '5 orë më parë',
      type: 'product',
      status: 'info'
    },
    {
      action: 'Përdorues i ri: john@example.com',
      time: '1 ditë më parë',
      type: 'user',
      status: 'info'
    },
    {
      action: 'Ofertë e pranuar: OFF-20241201-003',
      time: '2 ditë më parë',
      type: 'quote',
      status: 'success'
    },
    {
      action: 'Produkt i përditësuar: NVR 16 Kanale',
      time: '3 ditë më parë',
      type: 'product',
      status: 'info'
    }
  ];

  const topProducts = [
    { name: 'Kamera IP 4MP', sales: 15, revenue: '€1,275' },
    { name: 'NVR 8 Kanale', sales: 8, revenue: '€2,560' },
    { name: 'Switch PoE 8 Port', sales: 12, revenue: '€1,440' },
    { name: 'Kabllo UTP Cat6', sales: 25, revenue: '€1,125' }
  ];

  return (
    <div className="space-y-8">
      <h2 className="text-xl font-semibold text-gray-900">Statistikat e Sistemit</h2>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-gradient-to-br from-white to-gray-50 rounded-xl p-6 border border-gray-200 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg ${
                  stat.color === 'blue' ? 'bg-blue-100' :
                  stat.color === 'green' ? 'bg-green-100' :
                  stat.color === 'purple' ? 'bg-purple-100' :
                  'bg-orange-100'
                }`}>
                  <Icon className={`h-6 w-6 ${
                    stat.color === 'blue' ? 'text-blue-600' :
                    stat.color === 'green' ? 'text-green-600' :
                    stat.color === 'purple' ? 'text-purple-600' :
                    'text-orange-600'
                  }`} />
                </div>
                <div className={`text-sm font-medium px-2 py-1 rounded-full ${
                  stat.change.startsWith('+') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {stat.change}
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</p>
                <p className="text-xs text-gray-500">{stat.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Activity */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
            <Clock className="h-5 w-5 mr-2 text-gray-500" />
            Aktiviteti i Fundit
          </h3>
          <div className="space-y-4">
            {recentActivity.map((activity, index) => (
              <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                <div className="flex items-center space-x-3">
                  <div className={`w-2 h-2 rounded-full ${
                    activity.status === 'success' ? 'bg-green-500' : 'bg-blue-500'
                  }`}></div>
                  <span className="text-sm text-gray-700">{activity.action}</span>
                </div>
                <span className="text-xs text-gray-500">{activity.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
            <TrendingUp className="h-5 w-5 mr-2 text-gray-500" />
            Produktet më të Shitura
          </h3>
          <div className="space-y-4">
            {topProducts.map((product, index) => (
              <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{product.name}</p>
                  <p className="text-xs text-gray-500">{product.sales} shitje</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">{product.revenue}</p>
                  <div className="w-16 bg-gray-200 rounded-full h-1.5 mt-1">
                    <div 
                      className="bg-blue-600 h-1.5 rounded-full" 
                      style={{ width: `${(product.sales / 25) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Performance Chart Placeholder */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Performanca Mujore</h3>
        <div className="h-64 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <BarChart3 className="h-12 w-12 text-blue-400 mx-auto mb-4" />
            <p className="text-gray-600">Grafiku i performancës do të implementohet së shpejti</p>
            <p className="text-sm text-gray-500 mt-2">Statistika të detajuara për ofertat dhe shitjet</p>
          </div>
        </div>
      </div>
    </div>
  );
}