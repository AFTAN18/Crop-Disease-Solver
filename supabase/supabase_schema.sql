-- ==========================================
-- SUPABASE SCHEMA FOR CROP DISEASE DETECTION
-- ==========================================

-- 1. ENUMS
CREATE TYPE scan_status AS ENUM ('pending', 'processing', 'completed', 'failed');
CREATE TYPE disease_severity AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE prevention_type AS ENUM ('chemical', 'organic', 'cultural', 'biological');


-- 2. TABLES

-- Profiles (links to Supabase auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Scans (records of uploaded images)
CREATE TABLE scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  status scan_status DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Diseases (master catalogue)
CREATE TABLE diseases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  crop_type TEXT NOT NULL,
  severity disease_severity NOT NULL,
  description TEXT,
  thumbnail_url TEXT
);

-- Scan Results (AI inference output linking scans to diseases)
CREATE TABLE scan_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id UUID NOT NULL REFERENCES scans(id) ON DELETE CASCADE,
  disease_id UUID NOT NULL REFERENCES diseases(id) ON DELETE CASCADE,
  confidence_score FLOAT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Preventions (preventive measures mapped to specific diseases)
CREATE TABLE preventions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  disease_id UUID NOT NULL REFERENCES diseases(id) ON DELETE CASCADE,
  type prevention_type NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  priority_order INT DEFAULT 0
);

-- Treatments (curative steps mapped to specific diseases)
CREATE TABLE treatments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  disease_id UUID NOT NULL REFERENCES diseases(id) ON DELETE CASCADE,
  step_order INT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  product_name TEXT
);


-- 3. INDEXES
CREATE INDEX idx_scans_user_id ON scans(user_id);
CREATE INDEX idx_scan_results_scan_id ON scan_results(scan_id);
CREATE INDEX idx_preventions_disease_id ON preventions(disease_id);
CREATE INDEX idx_treatments_disease_id ON treatments(disease_id);


-- 4. TRIGGERS

-- Auto-create profile when a new auth user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', new.email);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Auto-update updated_at on scans
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW(); 
   RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_scans_updated_at
BEFORE UPDATE ON scans
FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();


-- 5. ROW LEVEL SECURITY (RLS) POLICIES

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE diseases ENABLE ROW LEVEL SECURITY;
ALTER TABLE scan_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE preventions ENABLE ROW LEVEL SECURITY;
ALTER TABLE treatments ENABLE ROW LEVEL SECURITY;

-- Profiles: Users read/update their own profile
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Scans: Users can only read, insert, update, delete their own scans
CREATE POLICY "Users can view own scans" ON scans FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own scans" ON scans FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own scans" ON scans FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own scans" ON scans FOR DELETE USING (auth.uid() = user_id);

-- Diseases: Publicly readable catalogue
CREATE POLICY "Diseases are readable by everyone" ON diseases FOR SELECT USING (true);

-- Scan Results: Users view results for their own scans
CREATE POLICY "Users can view own scan results" ON scan_results FOR SELECT USING (
  EXISTS (SELECT 1 FROM scans WHERE scans.id = scan_results.scan_id AND scans.user_id = auth.uid())
);
CREATE POLICY "Users can insert own scan results" ON scan_results FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM scans WHERE scans.id = scan_results.scan_id AND scans.user_id = auth.uid())
);

-- Preventions & Treatments: Publicly readable
CREATE POLICY "Preventions are readable by everyone" ON preventions FOR SELECT USING (true);
CREATE POLICY "Treatments are readable by everyone" ON treatments FOR SELECT USING (true);


-- 6. STORAGE BUCKET SETUP

-- Create 'crop-images' bucket
INSERT INTO storage.buckets (id, name, public) 
VALUES ('crop-images', 'crop-images', true)
ON CONFLICT (id) DO NOTHING;

-- Bucket RLS Policies
CREATE POLICY "Crop images are publicly accessible" 
  ON storage.objects FOR SELECT USING (bucket_id = 'crop-images');

CREATE POLICY "Users can upload their own crop images" 
  ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'crop-images' AND auth.role() = 'authenticated');

CREATE POLICY "Users can update their own crop images" 
  ON storage.objects FOR UPDATE USING (bucket_id = 'crop-images' AND auth.uid() = owner);

CREATE POLICY "Users can delete their own crop images" 
  ON storage.objects FOR DELETE USING (bucket_id = 'crop-images' AND auth.uid() = owner);


-- 7. SEED DATA

DO $$
DECLARE
  disease1_id UUID;
  disease2_id UUID;
  disease3_id UUID;
BEGIN
  -- Insert Diseases
  INSERT INTO diseases (name, crop_type, severity, description) 
  VALUES ('Late Blight', 'Tomato', 'critical', 'A devastating disease caused by the water mold Phytophthora infestans that spreads rapidly in cool, moist conditions.')
  RETURNING id INTO disease1_id;

  INSERT INTO diseases (name, crop_type, severity, description)
  VALUES ('Powdery Mildew', 'Wheat', 'medium', 'A fungal disease affecting a wide range of plants, characterized by white, powdery spots on leaves and stems.')
  RETURNING id INTO disease2_id;

  INSERT INTO diseases (name, crop_type, severity, description)
  VALUES ('Root Rot', 'Various', 'high', 'A disease attacking plant roots in poorly drained or overwatered soils, leading to wilting, yellowing, and eventual plant death.')
  RETURNING id INTO disease3_id;

  -- Insert Preventions
  INSERT INTO preventions (disease_id, type, title, description, priority_order) VALUES
  (disease1_id, 'cultural', 'Improve Air Circulation', 'Prune plant foliage and space plants properly to allow leaves to dry quickly.', 1),
  (disease1_id, 'chemical', 'Preventive Fungicide', 'Apply a copper-based fungicide before disease onset during wet weather.', 2),
  (disease2_id, 'organic', 'Neem Oil Spray', 'Spray a diluted neem oil solution early in the morning every two weeks.', 1),
  (disease3_id, 'cultural', 'Improve Soil Drainage', 'Ensure soil has good drainage; consider raised beds for heavy clay soils.', 1);

  -- Insert Treatments
  INSERT INTO treatments (disease_id, step_order, title, description, product_name) VALUES
  (disease1_id, 1, 'Remove Infected Material', 'Immediately carefully remove and burn or bin all infected leaves and stems.', NULL),
  (disease1_id, 2, 'Apply Treatment', 'Spray chlorothalonil to halt the spread of spores.', 'Chlorothalonil 500'),
  (disease2_id, 1, 'Prune and Destroy', 'Prune heavily infected lower leaves to restrict upward spread.', NULL),
  (disease3_id, 1, 'Stop Watering', 'Allow the soil to dry out entirely before the next watering.', NULL);
END $$;
