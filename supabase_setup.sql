-- supabase_setup.sql
-- Ejecuta este script en el editor SQL de Supabase para inicializar la base de datos

-- 1. Site Settings (Singleton)
CREATE TABLE IF NOT EXISTS site_settings (
  id integer PRIMARY KEY DEFAULT 1,
  name text NOT NULL DEFAULT 'Conoce Cartagena',
  primary_color_hex text NOT NULL DEFAULT '#0ea5e9',
  logo_main text,
  logo_favicon text,
  hero_banner text,
  whatsapp_number_global text,
  hero_heading text,
  hero_subheading text,
  feature_city_id uuid
);

-- 2. Cities
CREATE TABLE IF NOT EXISTS cities (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  image_url text,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Categories
CREATE TABLE IF NOT EXISTS categories (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  icon text,
  image_url text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Plans
CREATE TYPE plan_schedule_type AS ENUM ('fixed', 'flexible');
CREATE TYPE plan_status AS ENUM ('active', 'inactive', 'sold_out');

CREATE TABLE IF NOT EXISTS plans (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  city_id uuid REFERENCES cities(id) ON DELETE CASCADE,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  price_per_pax numeric NOT NULL DEFAULT 0,
  currency text DEFAULT 'COP',
  duration_hours int,
  schedule_type plan_schedule_type DEFAULT 'fixed',
  short_description text,
  content_blocks jsonb,
  includes jsonb,
  excludes jsonb,
  cancel_policy text,
  meeting_point text,
  whatsapp_base_message text,
  is_featured boolean DEFAULT false,
  status plan_status DEFAULT 'active',
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Plan Schedules
CREATE TABLE IF NOT EXISTS plan_schedules (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  plan_id uuid REFERENCES plans(id) ON DELETE CASCADE,
  time_string text NOT NULL,
  description text
);

-- 6. Plan Images
CREATE TABLE IF NOT EXISTS plan_images (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  plan_id uuid REFERENCES plans(id) ON DELETE CASCADE,
  url text NOT NULL,
  alt_text text,
  is_primary boolean DEFAULT false,
  sort_order integer DEFAULT 0
);

-- 7. FAQs
CREATE TABLE IF NOT EXISTS faq_items (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  question text NOT NULL,
  answer text NOT NULL,
  sort_order integer DEFAULT 0,
  is_active boolean DEFAULT true
);

-- 8. Testimonials
CREATE TABLE IF NOT EXISTS testimonials (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  author_name text NOT NULL,
  content text NOT NULL,
  rating integer DEFAULT 5,
  avatar_url text,
  is_active boolean DEFAULT true
);

-- 9. Itinerary Requests
CREATE TABLE IF NOT EXISTS itinerary_requests (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  city_id uuid REFERENCES cities(id),
  travel_dates jsonb,
  pax_count integer,
  budget_range text,
  trip_type text,
  user_email text,
  status text DEFAULT 'pending',
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 10. Itinerary Items
CREATE TABLE IF NOT EXISTS itinerary_items (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  request_id uuid REFERENCES itinerary_requests(id) ON DELETE CASCADE,
  day_number integer NOT NULL,
  block_time text NOT NULL, -- morning, noon, night
  plan_id uuid REFERENCES plans(id) ON DELETE SET NULL,
  recommendation_text text NOT NULL,
  estimated_price numeric
);

-- 11. Analytics Events
CREATE TABLE IF NOT EXISTS analytics_events (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  event_name text NOT NULL,
  plan_id uuid REFERENCES plans(id) ON DELETE SET NULL,
  metadata jsonb,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 12. Manual Converted Requests
CREATE TABLE IF NOT EXISTS manual_converted_requests (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  plan_id uuid REFERENCES plans(id) ON DELETE SET NULL,
  pax_count integer NOT NULL,
  amount_closed numeric NOT NULL,
  notes text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Set FK for feature_city_id
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS hero_banner text;
ALTER TABLE site_settings DROP CONSTRAINT IF EXISTS site_settings_feature_city_id_fkey;
ALTER TABLE site_settings ADD CONSTRAINT site_settings_feature_city_id_fkey FOREIGN KEY (feature_city_id) REFERENCES cities(id) ON DELETE SET NULL;

-- Create Storage Bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('images', 'images', true) ON CONFLICT (id) DO NOTHING;

-- Row Level Security (RLS) Policies

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view site settings" ON site_settings FOR SELECT USING (true);
CREATE POLICY "Admin can modify site settings" ON site_settings USING (auth.role() = 'authenticated');

ALTER TABLE cities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view active cities" ON cities FOR SELECT USING (is_active = true);
CREATE POLICY "Admin can modify cities" ON cities USING (auth.role() = 'authenticated');

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view categories" ON categories FOR SELECT USING (true);
CREATE POLICY "Admin can modify categories" ON categories USING (auth.role() = 'authenticated');

ALTER TABLE plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view active plans" ON plans FOR SELECT USING (status != 'inactive');
CREATE POLICY "Admin can modify plans" ON plans USING (auth.role() = 'authenticated');

ALTER TABLE plan_images ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view plan images" ON plan_images FOR SELECT USING (true);
CREATE POLICY "Admin can modify plan images" ON plan_images USING (auth.role() = 'authenticated');

ALTER TABLE plan_schedules ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view plan schedules" ON plan_schedules FOR SELECT USING (true);
CREATE POLICY "Admin can modify plan schedules" ON plan_schedules USING (auth.role() = 'authenticated');

ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view active testimonials" ON testimonials FOR SELECT USING (is_active = true);
CREATE POLICY "Admin can modify testimonials" ON testimonials USING (auth.role() = 'authenticated');

ALTER TABLE faq_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view active FAQs" ON faq_items FOR SELECT USING (is_active = true);
CREATE POLICY "Admin can modify FAQs" ON faq_items USING (auth.role() = 'authenticated');

-- Storage Policies
CREATE POLICY "Public can view images" ON storage.objects FOR SELECT USING (bucket_id = 'images');
CREATE POLICY "Admin can upload images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'images' AND auth.role() = 'authenticated');
CREATE POLICY "Admin can update images" ON storage.objects FOR UPDATE USING (bucket_id = 'images' AND auth.role() = 'authenticated');
CREATE POLICY "Admin can delete images" ON storage.objects FOR DELETE USING (bucket_id = 'images' AND auth.role() = 'authenticated');

-- Insert Initial Seed Data for Site Settings
INSERT INTO site_settings (id, name, primary_color_hex, hero_heading, hero_subheading) VALUES (1, 'Conoce Cartagena', '#0ea5e9', 'Descubre la Magia de Cartagena', 'Los mejores planes y experiencias en la ciudad heroica, diseÃ±ados a tu medida.') ON CONFLICT (id) DO NOTHING;
