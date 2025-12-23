export type TravelClass = 'economy' | 'business' | 'first';
export type BookingStatus = 'confirmed' | 'cancelled' | 'pending';
export type AppRole = 'admin' | 'user';

export interface Flight {
  id: string;
  airline: string;
  flight_number: string;
  from_city: string;
  to_city: string;
  departure_date: string;
  departure_time: string;
  arrival_time: string;
  economy_price: number;
  business_price: number;
  first_class_price: number;
  economy_seats: number;
  business_seats: number;
  first_class_seats: number;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: string;
  booking_id: string;
  user_id: string;
  flight_id: string;
  travel_class: TravelClass;
  total_price: number;
  passenger_name: string;
  status: BookingStatus;
  created_at: string;
  flight?: Flight;
}

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
  created_at: string;
}

export interface SearchParams {
  from: string;
  to: string;
  date: string;
}
