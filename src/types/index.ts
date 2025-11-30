export interface User {
  id: number;
  email: string;
  role: 'customer' | 'admin' | 'technician';
}

export interface Customer {
  id: number;
  user_id: number;
  first_name: string;
  last_name: string;
  phone?: string;
  address?: string;
  city?: string;
  postal_code?: string;
  date_of_birth?: string;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: number;
  name: string;
  description?: string;
  category_id?: number;
  category_name?: string;
  sku: string;
  price: number;
  cost_price?: number;
  stock_quantity: number;
  min_stock_level: number;
  image_url?: string;
  specifications?: any;
  warranty_year?: number;
  warranty_month?: number;
  warranty_details?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  id: number;
  product_id: number;
  quantity: number;
  product?: Product;
}

export interface Order {
  id: number;
  order_number: string;
  order_id: number;
  customer_id: number;
  custome_id?: number;
  order_date: string;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  order_status?: string;
  total_amount: number;
  Total_amount?: number;
  Product_Id?: number;
  Product_Name?: string;
  Quantity?: number;
  shipping_address?: string;
  Shipping_Address?: string;
  billing_address?: string;
  Billing_Address?: string;
  payment_method?: string;
  Payment_Method?: string;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  Payment_Status?: string;
  notes?: string;
  created_at: string;
  Created_At?: string;
  updated_at: string;
  Updated_At?: string;
  items_count?: number;
  items?: OrderItem[];
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  total_price: number;
  product_name?: string;
  product_sku?: string;
  product_image_url?: string;
  created_at: string;
}

export interface RepairAppointment {
  id: number;
  appointment_number: string;
  customer_id: number;
  technician_id?: number;
  appointment_date: string;
  appointment_time: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  device_type?: string;
  device_model?: string;
  issue_description?: string;
  estimated_cost?: number;
  actual_cost?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
  technician_first_name?: string;
  technician_last_name?: string;
  items?: RepairItem[];
}

export interface RepairItem {
  id: number;
  repair_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  total_price: number;
  product_name?: string;
  product_sku?: string;
  product_image_url?: string;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  parent_id?: number;
  is_active: boolean;
  created_at: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface ProductFilters {
  category?: number;
  search?: string;
  min_price?: number;
  max_price?: number;
  in_stock?: boolean;
  page?: number;
  limit?: number;
}
