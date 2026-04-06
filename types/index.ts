// User Roles
export type UserRole = 'customer' | 'store_admin' | 'ceo' | 'hr' | 'finance' | 'founder';

// Database Types
export interface Profile {
  id: string;
  created_at: string;
  full_name: string;
  avatar_url?: string;
  role: UserRole | UserRole[];
  wallet_balance: number;
  email: string;
}

export interface Store {
  id: string;
  created_at: string;
  name: string;
  description: string;
  store_type: 'bookstore' | 'fashion' | 'cinema' | 'food_court' | 'office' | 'hospital' | 'games';
  logo_url?: string;
  owner_id: string;
  admin_user_id: string;
  hours_open: string;
  hours_close: string;
  location_x: number;
  location_y: number;
  revenue: number;
}

export interface Product {
  id: string;
  created_at: string;
  store_id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  image_url?: string;
  product_type: 'physical' | 'digital' | 'service';
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price: number;
  created_at: string;
}

export interface Order {
  id: string;
  created_at: string;
  user_id: string;
  store_id: string;
  total: number;
  status: 'pending' | 'completed' | 'cancelled' | 'refunded';
  stripe_payment_intent_id?: string;
  items?: OrderItem[];
}

export interface CinemaSession {
  id: string;
  created_at: string;
  store_id: string;
  movie_title: string;
  description?: string;
  showtime: string;
  available_seats: number;
  total_seats: number;
  price: number;
  image_url?: string;
}

export interface CinemaBooking {
  id: string;
  created_at: string;
  user_id: string;
  session_id: string;
  seats_booked: number;
  total_price: number;
  status: 'confirmed' | 'cancelled';
  stripe_payment_intent_id?: string;
  seat_numbers?: number[];
}

export interface HospitalAppointment {
  id: string;
  created_at: string;
  store_id: string;
  user_id: string;
  doctor_name: string;
  appointment_date: string;
  appointment_time: string;
  reason: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  notes?: string;
}

export interface Game {
  id: string;
  created_at: string;
  store_id: string;
  name: string;
  description: string;
  game_type: 'free' | 'paid';
  entry_fee: number;
  max_players: number;
  rules?: string;
}

export interface GameScore {
  id: string;
  created_at: string;
  user_id: string;
  game_id: string;
  score: number;
  timestamp: string;
}

export interface Challenge {
  id: string;
  created_at: string;
  name: string;
  description: string;
  challenge_type: 'mall_wide' | 'store_specific' | 'game_specific';
  store_id?: string;
  game_id?: string;
  reward_type: 'badge' | 'credits' | 'coupon';
  reward_value: number;
  deadline?: string;
}

export interface UserChallenge {
  id: string;
  user_id: string;
  challenge_id: string;
  progress: number;
  completed_at?: string;
  created_at: string;
}

export interface Employee {
  id: string;
  created_at: string;
  user_id: string;
  store_id?: string;
  mall_role?: string;
  position: string;
  salary: number;
  hire_date: string;
}

export interface MallFinance {
  id: string;
  created_at: string;
  transaction_type: 'rent' | 'fee' | 'payout' | 'expense';
  store_id?: string;
  amount: number;
  description: string;
  status: 'pending' | 'completed';
}

// Cart Item Type
export interface CartItem {
  product_id: string;
  store_id: string;
  name: string;
  price: number;
  quantity: number;
  image_url?: string;
}

// Session Types
export interface CheckoutSession {
  items: OrderItem[];
  total: number;
  user_id: string;
}
