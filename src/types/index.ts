export interface Product {
  id: string;
  lines?: string;
  series?: string;
  model?: string;
  name: string;
  description: string;
  features?: string;
  // Technical specifications
  resolution?: '2MP' | '3MP' | '4MP' | '5MP' | '6MP' | '8MP' | 'N/A';
  product_type?: 'Fixed Camera' | 'Dome Camera' | 'PTZ Camera' | 'NVR' | 'DVR' | 'Switch' | 'Cable' | 'Accessory' | 'Service' | 'Other';
  channels?: number; // For NVR/DVR
  poe_ports?: number; // For switches
  cable_length?: number; // For cables in meters
  ir_distance?: number; // IR distance in meters
  housing_type?: 'Indoor' | 'Outdoor' | 'Indoor/Outdoor';
  power_consumption?: number; // Watts
  price_installer: number;
  price_client: number;
  category: 'kamera' | 'nvr' | 'kabllo' | 'aksesor' | 'sherbim';
  image_url?: string;
  created_at: string;
  updated_at: string;
}

export interface QuoteItem {
  product_id: string;
  quantity: number;
  price_used: number;
  original_price: number;
  discount_percent: number;
  product?: Product;
}

export interface Quote {
  id: string;
  quote_number: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  client_address: string;
  items: QuoteItem[];
  category_discounts: {
    kamera: number;
    nvr: number;
    kabllo: number;
    aksesor: number;
    sherbim: number;
  };
  subtotal: number;
  total_discount: number;
  tax: number;
  total: number;
  notes?: string;
  status: 'draft' | 'sent' | 'accepted' | 'rejected';
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  email: string;
  username: string;
  full_name: string;
  is_admin: boolean;
  user_type: 'installer' | 'client';
  created_at: string;
}