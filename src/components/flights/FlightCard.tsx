import { Plane, Clock, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Flight, TravelClass } from '@/types/database';
import { useNavigate } from 'react-router-dom';
import { useBooking } from '@/contexts/BookingContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

interface FlightCardProps {
  flight: Flight;
}

const FlightCard = ({ flight }: FlightCardProps) => {
  const navigate = useNavigate();
  const { setFlight } = useBooking();
  const { user } = useAuth();

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  const calculateDuration = () => {
    const [depH, depM] = flight.departure_time.split(':').map(Number);
    const [arrH, arrM] = flight.arrival_time.split(':').map(Number);
    let hours = arrH - depH;
    let minutes = arrM - depM;
    if (minutes < 0) {
      hours--;
      minutes += 60;
    }
    if (hours < 0) hours += 24;
    return `${hours}h ${minutes}m`;
  };

  const getSeatsForClass = (travelClass: TravelClass) => {
    switch (travelClass) {
      case 'economy': return flight.economy_seats;
      case 'business': return flight.business_seats;
      case 'first': return flight.first_class_seats;
    }
  };

  const handleBookNow = () => {
    if (!user) {
      toast({
        title: 'Please sign in',
        description: 'You need to be signed in to book a flight.',
        variant: 'destructive',
      });
      navigate('/auth');
      return;
    }
    setFlight(flight);
    navigate('/booking');
  };

  return (
    <div className="flight-card overflow-hidden">
      {/* Header */}
      <div className="bg-primary/5 px-6 py-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Plane className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">{flight.airline}</h3>
              <p className="text-sm text-muted-foreground">{flight.flight_number}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">{formatDate(flight.departure_date)}</p>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="h-3 w-3" />
              {calculateDuration()}
            </div>
          </div>
        </div>
      </div>

      {/* Route */}
      <div className="px-6 py-6">
        <div className="flex items-center justify-between mb-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-foreground">{formatTime(flight.departure_time)}</p>
            <p className="text-lg font-medium text-foreground">{flight.from_city}</p>
          </div>
          
          <div className="flex-1 px-4">
            <div className="relative">
              <div className="border-t-2 border-dashed border-muted-foreground/30" />
              <Plane className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-5 w-5 text-secondary rotate-90" />
            </div>
          </div>
          
          <div className="text-center">
            <p className="text-2xl font-bold text-foreground">{formatTime(flight.arrival_time)}</p>
            <p className="text-lg font-medium text-foreground">{flight.to_city}</p>
          </div>
        </div>

        {/* Prices */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <PriceCard
            label="Economy"
            price={Number(flight.economy_price)}
            seats={flight.economy_seats}
          />
          <PriceCard
            label="Business"
            price={Number(flight.business_price)}
            seats={flight.business_seats}
          />
          <PriceCard
            label="First Class"
            price={Number(flight.first_class_price)}
            seats={flight.first_class_seats}
          />
        </div>

        <Button
          onClick={handleBookNow}
          variant="hero"
          size="lg"
          className="w-full"
        >
          Book Now
        </Button>
      </div>
    </div>
  );
};

interface PriceCardProps {
  label: string;
  price: number;
  seats: number;
}

const PriceCard = ({ label, price, seats }: PriceCardProps) => {
  const isLowSeats = seats <= 10;
  const isSoldOut = seats === 0;

  return (
    <div className={`p-3 rounded-lg border text-center ${isSoldOut ? 'bg-muted/50 border-muted' : 'bg-card border-border'}`}>
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      <p className={`text-lg font-bold ${isSoldOut ? 'text-muted-foreground' : 'text-foreground'}`}>
        {isSoldOut ? 'Sold Out' : `$${price.toFixed(0)}`}
      </p>
      <div className={`flex items-center justify-center gap-1 text-xs ${isLowSeats ? 'text-destructive' : 'text-muted-foreground'}`}>
        <Users className="h-3 w-3" />
        {seats} left
      </div>
    </div>
  );
};

export default FlightCard;
