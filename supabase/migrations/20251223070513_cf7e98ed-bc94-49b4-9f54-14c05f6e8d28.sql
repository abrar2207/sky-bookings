-- Create enum for user roles
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- Create enum for travel class
CREATE TYPE public.travel_class AS ENUM ('economy', 'business', 'first');

-- Create enum for booking status
CREATE TYPE public.booking_status AS ENUM ('confirmed', 'cancelled', 'pending');

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Create user_roles table (separate for security)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  UNIQUE (user_id, role)
);

-- Create flights table
CREATE TABLE public.flights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  airline TEXT NOT NULL,
  flight_number TEXT NOT NULL,
  from_city TEXT NOT NULL,
  to_city TEXT NOT NULL,
  departure_date DATE NOT NULL,
  departure_time TIME NOT NULL,
  arrival_time TIME NOT NULL,
  economy_price DECIMAL(10,2) NOT NULL,
  business_price DECIMAL(10,2) NOT NULL,
  first_class_price DECIMAL(10,2) NOT NULL,
  economy_seats INTEGER NOT NULL DEFAULT 100,
  business_seats INTEGER NOT NULL DEFAULT 30,
  first_class_seats INTEGER NOT NULL DEFAULT 10,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Create bookings table
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id TEXT NOT NULL UNIQUE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  flight_id UUID REFERENCES public.flights(id) ON DELETE CASCADE NOT NULL,
  travel_class travel_class NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  passenger_name TEXT NOT NULL,
  status booking_status NOT NULL DEFAULT 'confirmed',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- User roles policies
CREATE POLICY "Users can view own roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage roles"
  ON public.user_roles FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Flights policies (public read, admin write)
CREATE POLICY "Anyone can view flights"
  ON public.flights FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert flights"
  ON public.flights FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update flights"
  ON public.flights FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete flights"
  ON public.flights FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Bookings policies
CREATE POLICY "Users can view own bookings"
  ON public.bookings FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own bookings"
  ON public.bookings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all bookings"
  ON public.bookings FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Create function to handle new user
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (new.id, COALESCE(new.raw_user_meta_data ->> 'full_name', 'User'), new.email);
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (new.id, 'user');
  
  RETURN new;
END;
$$;

-- Trigger for new user
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_flights_updated_at
  BEFORE UPDATE ON public.flights
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Function to reduce seat count on booking
CREATE OR REPLACE FUNCTION public.reduce_seats_on_booking()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF NEW.travel_class = 'economy' THEN
    UPDATE public.flights SET economy_seats = economy_seats - 1 WHERE id = NEW.flight_id AND economy_seats > 0;
  ELSIF NEW.travel_class = 'business' THEN
    UPDATE public.flights SET business_seats = business_seats - 1 WHERE id = NEW.flight_id AND business_seats > 0;
  ELSIF NEW.travel_class = 'first' THEN
    UPDATE public.flights SET first_class_seats = first_class_seats - 1 WHERE id = NEW.flight_id AND first_class_seats > 0;
  END IF;
  RETURN NEW;
END;
$$;

-- Trigger for seat reduction
CREATE TRIGGER on_booking_created
  AFTER INSERT ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.reduce_seats_on_booking();

-- Insert sample flight data
INSERT INTO public.flights (airline, flight_number, from_city, to_city, departure_date, departure_time, arrival_time, economy_price, business_price, first_class_price, economy_seats, business_seats, first_class_seats) VALUES
('SkyWings Airlines', 'SW101', 'New York', 'Los Angeles', CURRENT_DATE + 1, '08:00', '11:30', 299.00, 599.00, 1299.00, 120, 40, 12),
('SkyWings Airlines', 'SW102', 'New York', 'Los Angeles', CURRENT_DATE + 1, '14:00', '17:30', 319.00, 649.00, 1399.00, 120, 40, 12),
('Pacific Air', 'PA201', 'Los Angeles', 'New York', CURRENT_DATE + 2, '09:00', '17:00', 289.00, 579.00, 1249.00, 100, 30, 10),
('Atlantic Airways', 'AA301', 'Chicago', 'Miami', CURRENT_DATE + 1, '10:30', '14:45', 199.00, 399.00, 899.00, 150, 50, 15),
('Atlantic Airways', 'AA302', 'Miami', 'Chicago', CURRENT_DATE + 3, '16:00', '20:15', 209.00, 419.00, 929.00, 150, 50, 15),
('Global Express', 'GE401', 'San Francisco', 'Seattle', CURRENT_DATE + 1, '07:00', '09:15', 149.00, 299.00, 699.00, 80, 25, 8),
('Global Express', 'GE402', 'Seattle', 'San Francisco', CURRENT_DATE + 2, '18:00', '20:15', 159.00, 319.00, 749.00, 80, 25, 8),
('SkyWings Airlines', 'SW501', 'Boston', 'Washington DC', CURRENT_DATE + 1, '06:30', '08:00', 129.00, 259.00, 599.00, 90, 30, 10),
('Pacific Air', 'PA601', 'Denver', 'Las Vegas', CURRENT_DATE + 2, '11:00', '12:30', 119.00, 239.00, 549.00, 100, 35, 12),
('Atlantic Airways', 'AA701', 'Houston', 'Dallas', CURRENT_DATE + 1, '15:00', '16:15', 89.00, 179.00, 399.00, 110, 40, 14);