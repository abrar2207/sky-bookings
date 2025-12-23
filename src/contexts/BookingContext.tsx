import React, { createContext, useContext, useState } from 'react';
import { Flight, TravelClass } from '@/types/database';

interface BookingData {
  flight: Flight | null;
  travelClass: TravelClass;
  passengerName: string;
  totalPrice: number;
}

interface BookingContextType {
  bookingData: BookingData;
  setFlight: (flight: Flight) => void;
  setTravelClass: (travelClass: TravelClass) => void;
  setPassengerName: (name: string) => void;
  calculatePrice: (flight: Flight, travelClass: TravelClass) => number;
  clearBooking: () => void;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export const BookingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [bookingData, setBookingData] = useState<BookingData>({
    flight: null,
    travelClass: 'economy',
    passengerName: '',
    totalPrice: 0,
  });

  const calculatePrice = (flight: Flight, travelClass: TravelClass): number => {
    switch (travelClass) {
      case 'economy':
        return Number(flight.economy_price);
      case 'business':
        return Number(flight.business_price);
      case 'first':
        return Number(flight.first_class_price);
      default:
        return Number(flight.economy_price);
    }
  };

  const setFlight = (flight: Flight) => {
    const price = calculatePrice(flight, bookingData.travelClass);
    setBookingData(prev => ({ ...prev, flight, totalPrice: price }));
  };

  const setTravelClass = (travelClass: TravelClass) => {
    const price = bookingData.flight ? calculatePrice(bookingData.flight, travelClass) : 0;
    setBookingData(prev => ({ ...prev, travelClass, totalPrice: price }));
  };

  const setPassengerName = (passengerName: string) => {
    setBookingData(prev => ({ ...prev, passengerName }));
  };

  const clearBooking = () => {
    setBookingData({
      flight: null,
      travelClass: 'economy',
      passengerName: '',
      totalPrice: 0,
    });
  };

  return (
    <BookingContext.Provider value={{
      bookingData,
      setFlight,
      setTravelClass,
      setPassengerName,
      calculatePrice,
      clearBooking,
    }}>
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (context === undefined) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return context;
};
