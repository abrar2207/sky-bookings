import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle, Plane, Calendar, MapPin, User, CreditCard, Download, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Layout from '@/components/layout/Layout';
import { supabase } from '@/integrations/supabase/client';
import { Booking, Flight } from '@/types/database';

const Confirmation = () => {
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get('bookingId');
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBooking = async () => {
      if (!bookingId) return;

      try {
        const { data, error } = await supabase
          .from('bookings')
          .select(`
            *,
            flight:flights(*)
          `)
          .eq('booking_id', bookingId)
          .maybeSingle();

        if (error) throw error;
        setBooking(data as unknown as Booking);
      } catch (error) {
        console.error('Error fetching booking:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [bookingId]);

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading confirmation...</div>
        </div>
      </Layout>
    );
  }

  if (!booking) {
    return (
      <Layout>
        <div className="min-h-screen flex flex-col items-center justify-center text-center p-4">
          <h1 className="text-2xl font-bold text-foreground mb-4">Booking not found</h1>
          <p className="text-muted-foreground mb-6">We couldn't find the booking you're looking for.</p>
          <Button asChild>
            <Link to="/">Return Home</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  const flight = booking.flight as Flight;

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
      <div className="min-h-screen bg-background py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            {/* Success Header */}
            <div className="text-center mb-8 animate-fade-in">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 text-green-600 mb-4">
                <CheckCircle className="h-10 w-10" />
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
                Booking Confirmed!
              </h1>
              <p className="text-muted-foreground text-lg">
                Your flight has been successfully booked
              </p>
            </div>

            {/* Booking Details Card */}
            <div className="bg-card rounded-2xl border border-border shadow-lg overflow-hidden animate-slide-up">
              {/* Booking ID Banner */}
              <div className="bg-primary text-primary-foreground px-6 py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-primary-foreground/80 text-sm">Booking Reference</p>
                    <p className="text-2xl font-bold tracking-wider">{booking.booking_id}</p>
                  </div>
                  <Plane className="h-8 w-8 opacity-50" />
                </div>
              </div>

              {/* Flight Details */}
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Flight Info */}
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-2">Flight</h3>
                    <p className="font-semibold text-foreground">{flight.airline}</p>
                    <p className="text-muted-foreground">{flight.flight_number}</p>
                  </div>

                  {/* Date */}
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      Date
                    </h3>
                    <p className="font-semibold text-foreground">{formatDate(flight.departure_date)}</p>
                  </div>

                  {/* Route */}
                  <div className="md:col-span-2">
                    <h3 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      Route
                    </h3>
                    <div className="flex items-center gap-4">
                      <div>
                        <p className="text-xl font-bold text-foreground">{formatTime(flight.departure_time)}</p>
                        <p className="text-muted-foreground">{flight.from_city}</p>
                      </div>
                      <div className="flex-1 border-t-2 border-dashed border-muted-foreground/30 relative">
                        <Plane className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-4 w-4 text-secondary rotate-90" />
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-foreground">{formatTime(flight.arrival_time)}</p>
                        <p className="text-muted-foreground">{flight.to_city}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-border pt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Passenger */}
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-1">
                      <User className="h-4 w-4" />
                      Passenger
                    </h3>
                    <p className="font-semibold text-foreground">{booking.passenger_name}</p>
                  </div>

                  {/* Class */}
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-2">Class</h3>
                    <p className="font-semibold text-foreground capitalize">{booking.travel_class}</p>
                  </div>

                  {/* Amount Paid */}
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-1">
                      <CreditCard className="h-4 w-4" />
                      Amount Paid
                    </h3>
                    <p className="text-xl font-bold text-primary">${Number(booking.total_price).toFixed(2)}</p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="bg-muted/50 px-6 py-4 flex flex-col sm:flex-row gap-3">
                <Button variant="outline" className="flex-1" asChild>
                  <Link to="/dashboard">
                    <Download className="h-4 w-4 mr-2" />
                    View My Bookings
                  </Link>
                </Button>
                <Button variant="hero" className="flex-1" asChild>
                  <Link to="/">
                    <Home className="h-4 w-4 mr-2" />
                    Book Another Flight
                  </Link>
                </Button>
              </div>
            </div>

            {/* Info */}
            <p className="text-center text-sm text-muted-foreground mt-6">
              A confirmation email has been sent to your registered email address.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Confirmation;
