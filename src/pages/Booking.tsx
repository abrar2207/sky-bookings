import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Plane, ArrowLeft, User, Clock, MapPin, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Layout from '@/components/layout/Layout';
import { useBooking } from '@/contexts/BookingContext';
import { useAuth } from '@/contexts/AuthContext';
import { TravelClass } from '@/types/database';
import { toast } from '@/hooks/use-toast';

const Booking = () => {
  const navigate = useNavigate();
  const { bookingData, setTravelClass, setPassengerName, calculatePrice } = useBooking();
  const { user, profile } = useAuth();
  const [selectedClass, setSelectedClass] = useState<TravelClass>(bookingData.travelClass);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    if (!bookingData.flight) {
      navigate('/');
      return;
    }
    if (profile?.full_name && !bookingData.passengerName) {
      setPassengerName(profile.full_name);
    }
  }, [user, bookingData.flight, navigate, profile, setPassengerName, bookingData.passengerName]);

  if (!bookingData.flight) {
    return null;
  }

  const flight = bookingData.flight;

  const handleClassChange = (travelClass: TravelClass) => {
    setSelectedClass(travelClass);
    setTravelClass(travelClass);
  };

  const getSeats = (travelClass: TravelClass) => {
    switch (travelClass) {
      case 'economy': return flight.economy_seats;
      case 'business': return flight.business_seats;
      case 'first': return flight.first_class_seats;
    }
  };

  const handleContinue = () => {
    if (!bookingData.passengerName.trim()) {
      toast({
        title: 'Missing passenger name',
        description: 'Please enter the passenger name.',
        variant: 'destructive',
      });
      return;
    }

    if (getSeats(selectedClass) === 0) {
      toast({
        title: 'No seats available',
        description: 'This class is sold out. Please select another class.',
        variant: 'destructive',
      });
      return;
    }

    navigate('/payment');
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="bg-primary text-primary-foreground py-8">
          <div className="container mx-auto px-4">
            <Button variant="ghost" asChild className="mb-4 text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10">
              <Link to="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Search
              </Link>
            </Button>
            <h1 className="font-display text-3xl font-bold">Complete Your Booking</h1>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Flight Summary */}
              <div className="bg-card rounded-xl border border-border p-6">
                <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Plane className="h-5 w-5 text-primary" />
                  Flight Details
                </h2>
                
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-muted-foreground">{flight.airline}</p>
                    <p className="font-medium text-foreground">{flight.flight_number}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">{formatDate(flight.departure_date)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-foreground">{formatTime(flight.departure_time)}</p>
                    <p className="text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {flight.from_city}
                    </p>
                  </div>
                  
                  <div className="flex-1 border-t-2 border-dashed border-muted-foreground/30 relative">
                    <Plane className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-4 w-4 text-secondary rotate-90" />
                  </div>
                  
                  <div className="text-center">
                    <p className="text-2xl font-bold text-foreground">{formatTime(flight.arrival_time)}</p>
                    <p className="text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {flight.to_city}
                    </p>
                  </div>
                </div>
              </div>

              {/* Class Selection */}
              <div className="bg-card rounded-xl border border-border p-6">
                <h2 className="text-lg font-semibold text-foreground mb-4">Select Travel Class</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <ClassOption
                    label="Economy"
                    price={Number(flight.economy_price)}
                    seats={flight.economy_seats}
                    selected={selectedClass === 'economy'}
                    onClick={() => handleClassChange('economy')}
                  />
                  <ClassOption
                    label="Business"
                    price={Number(flight.business_price)}
                    seats={flight.business_seats}
                    selected={selectedClass === 'business'}
                    onClick={() => handleClassChange('business')}
                  />
                  <ClassOption
                    label="First Class"
                    price={Number(flight.first_class_price)}
                    seats={flight.first_class_seats}
                    selected={selectedClass === 'first'}
                    onClick={() => handleClassChange('first')}
                  />
                </div>
              </div>

              {/* Passenger Details */}
              <div className="bg-card rounded-xl border border-border p-6">
                <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <User className="h-5 w-5 text-primary" />
                  Passenger Details
                </h2>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="passengerName">Full Name (as on ID)</Label>
                    <Input
                      id="passengerName"
                      type="text"
                      placeholder="Enter passenger's full name"
                      value={bookingData.passengerName}
                      onChange={(e) => setPassengerName(e.target.value)}
                      className="h-12"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Price Summary Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-card rounded-xl border border-border p-6 sticky top-24">
                <h2 className="text-lg font-semibold text-foreground mb-4">Price Summary</h2>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Base Fare ({selectedClass})</span>
                    <span>${calculatePrice(flight, selectedClass).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Taxes & Fees</span>
                    <span>Included</span>
                  </div>
                  <div className="border-t border-border pt-3">
                    <div className="flex justify-between text-lg font-bold text-foreground">
                      <span>Total</span>
                      <span className="text-primary">${calculatePrice(flight, selectedClass).toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <Button
                  onClick={handleContinue}
                  variant="hero"
                  size="lg"
                  className="w-full"
                >
                  Continue to Payment
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

interface ClassOptionProps {
  label: string;
  price: number;
  seats: number;
  selected: boolean;
  onClick: () => void;
}

const ClassOption = ({ label, price, seats, selected, onClick }: ClassOptionProps) => {
  const isSoldOut = seats === 0;

  return (
    <button
      onClick={onClick}
      disabled={isSoldOut}
      className={`p-4 rounded-xl border-2 text-left transition-all ${
        isSoldOut
          ? 'bg-muted/50 border-muted cursor-not-allowed'
          : selected
          ? 'border-primary bg-primary/5'
          : 'border-border hover:border-primary/50'
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="font-semibold text-foreground">{label}</span>
        {selected && <Check className="h-5 w-5 text-primary" />}
      </div>
      <p className={`text-2xl font-bold ${isSoldOut ? 'text-muted-foreground' : 'text-primary'}`}>
        {isSoldOut ? 'Sold Out' : `$${price.toFixed(0)}`}
      </p>
      <p className={`text-sm ${seats <= 10 ? 'text-destructive' : 'text-muted-foreground'}`}>
        {seats} seats left
      </p>
    </button>
  );
};

export default Booking;
