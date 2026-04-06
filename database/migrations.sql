-- Virtual Mall Database Schema
-- Run this SQL in Supabase SQL Editor to set up the entire database

-- ============================================
-- PROFILES TABLE (extends auth.users)
-- ============================================
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  role TEXT[] DEFAULT ARRAY['customer'], -- Can have multiple roles
  wallet_balance DECIMAL(10, 2) DEFAULT 0,
  badge_ids TEXT[] DEFAULT ARRAY[]::TEXT[]
);

-- ============================================
-- STORES TABLE
-- ============================================
CREATE TABLE public.stores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  name TEXT NOT NULL,
  description TEXT,
  store_type TEXT NOT NULL CHECK (store_type IN ('bookstore', 'fashion', 'cinema', 'food_court', 'office', 'hospital', 'games')),
  logo_url TEXT,
  owner_id uuid REFERENCES public.profiles ON DELETE SET NULL,
  admin_user_id uuid REFERENCES public.profiles ON DELETE SET NULL,
  hours_open TIME DEFAULT '09:00:00',
  hours_close TIME DEFAULT '21:00:00',
  location_x INTEGER,
  location_y INTEGER,
  revenue DECIMAL(12, 2) DEFAULT 0,
  is_active BOOLEAN DEFAULT true
);

-- ============================================
-- PRODUCTS TABLE
-- ============================================
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  store_id uuid NOT NULL REFERENCES public.stores ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  stock INTEGER DEFAULT 0,
  image_url TEXT,
  product_type TEXT NOT NULL DEFAULT 'physical' CHECK (product_type IN ('physical', 'digital', 'service')),
  sku TEXT UNIQUE,
  category TEXT
);

-- ============================================
-- ORDERS TABLE
-- ============================================
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  user_id uuid NOT NULL REFERENCES public.profiles ON DELETE CASCADE,
  store_id uuid NOT NULL REFERENCES public.stores ON DELETE SET NULL,
  total DECIMAL(12, 2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'cancelled', 'refunded')),
  stripe_payment_intent_id TEXT,
  shipping_address TEXT,
  notes TEXT
);

-- ============================================
-- ORDER ITEMS TABLE
-- ============================================
CREATE TABLE public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  order_id uuid NOT NULL REFERENCES public.orders ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products ON DELETE SET NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  price DECIMAL(10, 2) NOT NULL
);

-- ============================================
-- CINEMA SESSIONS TABLE
-- ============================================
CREATE TABLE public.cinema_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  store_id uuid NOT NULL REFERENCES public.stores ON DELETE CASCADE,
  movie_title TEXT NOT NULL,
  description TEXT,
  showtime TIMESTAMP WITH TIME ZONE NOT NULL,
  available_seats INTEGER NOT NULL,
  total_seats INTEGER NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  image_url TEXT,
  genre TEXT,
  duration_minutes INTEGER
);

-- ============================================
-- CINEMA BOOKINGS TABLE
-- ============================================
CREATE TABLE public.cinema_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  user_id uuid NOT NULL REFERENCES public.profiles ON DELETE CASCADE,
  session_id uuid NOT NULL REFERENCES public.cinema_sessions ON DELETE CASCADE,
  seats_booked INTEGER NOT NULL DEFAULT 1,
  total_price DECIMAL(10, 2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
  stripe_payment_intent_id TEXT,
  seat_numbers TEXT[] DEFAULT ARRAY[]::TEXT[],
  confirmation_code TEXT UNIQUE
);

-- ============================================
-- HOSPITAL APPOINTMENTS TABLE
-- ============================================
CREATE TABLE public.hospital_appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  store_id uuid NOT NULL REFERENCES public.stores ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles ON DELETE CASCADE,
  doctor_name TEXT NOT NULL,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
  notes TEXT,
  confirmation_code TEXT UNIQUE
);

-- ============================================
-- GAMES TABLE
-- ============================================
CREATE TABLE public.games (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  store_id uuid REFERENCES public.stores ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  game_type TEXT NOT NULL CHECK (game_type IN ('free', 'paid')),
  entry_fee DECIMAL(10, 2) DEFAULT 0,
  max_players INTEGER,
  rules TEXT,
  thumbnail_url TEXT
);

-- ============================================
-- GAME SCORES TABLE
-- ============================================
CREATE TABLE public.game_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  user_id uuid NOT NULL REFERENCES public.profiles ON DELETE CASCADE,
  game_id uuid NOT NULL REFERENCES public.games ON DELETE CASCADE,
  score INTEGER NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- ============================================
-- CHALLENGES TABLE
-- ============================================
CREATE TABLE public.challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  name TEXT NOT NULL,
  description TEXT,
  challenge_type TEXT NOT NULL CHECK (challenge_type IN ('mall_wide', 'store_specific', 'game_specific')),
  store_id uuid REFERENCES public.stores ON DELETE CASCADE,
  game_id uuid REFERENCES public.games ON DELETE CASCADE,
  reward_type TEXT NOT NULL CHECK (reward_type IN ('badge', 'credits', 'coupon')),
  reward_value DECIMAL(10, 2) DEFAULT 0,
  deadline TIMESTAMP WITH TIME ZONE,
  requirements_json JSONB DEFAULT '{}'::JSONB
);

-- ============================================
-- USER CHALLENGES TABLE
-- ============================================
CREATE TABLE public.user_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles ON DELETE CASCADE,
  challenge_id uuid NOT NULL REFERENCES public.challenges ON DELETE CASCADE,
  progress_json JSONB DEFAULT '{}'::JSONB,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, challenge_id)
);

-- ============================================
-- EMPLOYEES TABLE
-- ============================================
CREATE TABLE public.employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  user_id uuid NOT NULL REFERENCES public.profiles ON DELETE CASCADE,
  store_id uuid REFERENCES public.stores ON DELETE SET NULL,
  mall_role TEXT CHECK (mall_role IN ('hr', 'finance', 'operations')),
  position TEXT NOT NULL,
  salary DECIMAL(12, 2) NOT NULL,
  hire_date DATE NOT NULL,
  is_active BOOLEAN DEFAULT true
);

-- ============================================
-- MALL FINANCES TABLE
-- ============================================
CREATE TABLE public.mall_finances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('rent', 'fee', 'payout', 'expense', 'revenue')),
  store_id uuid REFERENCES public.stores ON DELETE SET NULL,
  amount DECIMAL(12, 2) NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'completed')),
  reference_id TEXT,
  notes TEXT
);

-- ============================================
-- BADGES TABLE (for achievements)
-- ============================================
CREATE TABLE public.badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  icon_url TEXT,
  criteria TEXT
);

-- ============================================
-- COUPONS TABLE (for rewards)
-- ============================================
CREATE TABLE public.coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  code TEXT UNIQUE NOT NULL,
  description TEXT,
  discount_percent DECIMAL(5, 2),
  discount_amount DECIMAL(10, 2),
  valid_until TIMESTAMP WITH TIME ZONE,
  max_uses INTEGER,
  uses_count INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true
);

-- ============================================
-- USER COUPONS TABLE
-- ============================================
CREATE TABLE public.user_coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  user_id uuid NOT NULL REFERENCES public.profiles ON DELETE CASCADE,
  coupon_id uuid NOT NULL REFERENCES public.coupons ON DELETE CASCADE,
  used_at TIMESTAMP WITH TIME ZONE
);

-- ============================================
-- NOTIFICATIONS TABLE
-- ============================================
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  user_id uuid NOT NULL REFERENCES public.profiles ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT,
  data_json JSONB DEFAULT '{}'::JSONB,
  is_read BOOLEAN DEFAULT false
);

-- ============================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================

-- Profiles: Users can only view their own profile, admins can view all
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_select_self_or_admin" ON public.profiles FOR SELECT
  USING (
    auth.uid() = id OR 
    EXISTS (
      SELECT 1 FROM public.profiles p 
      WHERE p.id = auth.uid() AND (p.role @> ARRAY['ceo', 'founder']::TEXT[])
    )
  );

CREATE POLICY "profiles_update_self" ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Stores: Everyone can view, store admins can update their own
ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "stores_select_all" ON public.stores FOR SELECT USING (true);
CREATE POLICY "stores_update_admin" ON public.stores FOR UPDATE
  USING (admin_user_id = auth.uid());

CREATE POLICY "stores_insert_founder" ON public.stores FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role @> ARRAY['founder']::TEXT[]
    )
  );

-- Products: Everyone can view, store admins can manage
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "products_select_all" ON public.products FOR SELECT USING (true);
CREATE POLICY "products_manage_admin" ON public.products
  USING (
    EXISTS (
      SELECT 1 FROM public.stores 
      WHERE stores.id = store_id AND stores.admin_user_id = auth.uid()
    )
  );

-- Orders: Users see their own, store admins see their store's, admins see all
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "orders_select_own_or_admin" ON public.orders FOR SELECT
  USING (
    auth.uid() = user_id OR
    EXISTS (
      SELECT 1 FROM public.stores WHERE stores.id = store_id AND stores.admin_user_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role @> ARRAY['ceo', 'finance']::TEXT[]
    )
  );

-- Cinema bookings: Users see their own, store admins see their store's
ALTER TABLE public.cinema_bookings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "cinema_bookings_select_own_or_admin" ON public.cinema_bookings FOR SELECT
  USING (
    auth.uid() = user_id OR
    EXISTS (
      SELECT 1 FROM public.cinema_sessions cs
      JOIN public.stores s ON cs.store_id = s.id
      WHERE cs.id = session_id AND s.admin_user_id = auth.uid()
    )
  );

-- Hospital appointments: Users see their own, store admins see their store's
ALTER TABLE public.hospital_appointments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "hospital_appts_select_own_or_admin" ON public.hospital_appointments FOR SELECT
  USING (
    auth.uid() = user_id OR
    EXISTS (
      SELECT 1 FROM public.stores
      WHERE stores.id = store_id AND stores.admin_user_id = auth.uid()
    )
  );

-- Game scores: Everyone can view all scores
ALTER TABLE public.game_scores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "game_scores_select_all" ON public.game_scores FOR SELECT USING (true);

-- Employees: HR can manage, employees see their own
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
CREATE POLICY "employees_select_own_or_hr" ON public.employees FOR SELECT
  USING (
    auth.uid() = user_id OR
    EXISTS (
      SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role @> ARRAY['hr']::TEXT[]
    )
  );

-- Notifications: Users only see their own
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "notifications_select_own" ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX idx_profiles_role ON public.profiles USING GIN(role);
CREATE INDEX idx_stores_store_type ON public.stores(store_type);
CREATE INDEX idx_stores_admin_user_id ON public.stores(admin_user_id);
CREATE INDEX idx_products_store_id ON public.products(store_id);
CREATE INDEX idx_orders_user_id ON public.orders(user_id);
CREATE INDEX idx_orders_store_id ON public.orders(store_id);
CREATE INDEX idx_orders_status ON public.orders(status);
CREATE INDEX idx_cinema_bookings_user_id ON public.cinema_bookings(user_id);
CREATE INDEX idx_cinema_bookings_session_id ON public.cinema_bookings(session_id);
CREATE INDEX idx_hospital_appts_user_id ON public.hospital_appointments(user_id);
CREATE INDEX idx_hospital_appts_store_id ON public.hospital_appointments(store_id);
CREATE INDEX idx_game_scores_user_id ON public.game_scores(user_id);
CREATE INDEX idx_game_scores_game_id ON public.game_scores(game_id);
CREATE INDEX idx_game_scores_created ON public.game_scores(created_at DESC);

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Update the updated_at timestamp on table changes
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_stores_updated_at BEFORE UPDATE ON public.stores
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Auto-generate confirmation codes
CREATE OR REPLACE FUNCTION generate_confirmation_code()
RETURNS TRIGGER AS $$
BEGIN
  NEW.confirmation_code = UPPER(SUBSTRING(MD5(RANDOM()::TEXT), 1, 8));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER generate_cinema_booking_code BEFORE INSERT ON public.cinema_bookings
  FOR EACH ROW EXECUTE FUNCTION generate_confirmation_code();

CREATE TRIGGER generate_hospital_appt_code BEFORE INSERT ON public.hospital_appointments
  FOR EACH ROW EXECUTE FUNCTION generate_confirmation_code();
