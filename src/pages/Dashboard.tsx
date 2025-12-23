import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Plane, Calendar, MapPin, Ticket, User, LogOut, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Layout from '@/components/layout/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Booking, Flight } from '@/types/database';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, profile, signOut } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    const fetchBookings = async () => {
      try {
        const { data, error } = await supabase
          .from('bookings')
          .select(`
            *,
            flight:flights(*)
          `)
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setBookings((data as unknown as Booking[]) || []);
      } catch (error) {
        console.error('Error fetching bookings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [user, navigate]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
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
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="bg-primary text-primary-foreground py-12">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl font-bold mb-2">My Dashboard</h1>
                <p className="text-primary-foreground/80 flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Welcome back, {profile?.full_name || 'Traveler'}!
                </p>
              </div>
              <Button
                onClick={handleSignOut}
                variant="outline"
                className="border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10 w-fit"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          {/* Bookings */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                <Ticket className="h-6 w-6 text-primary" />
                My Bookings
              </h2>
              <Button asChild>
                <Link to="/">Book New Flight</Link>
              </Button>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 text-primary animate-spin" />
              </div>
            ) : bookings.length === 0 ? (
              <div className="text-center py-20 bg-card rounded-xl border border-border">
                <Plane className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-2">No bookings yet</h3>
                <p className="text-muted-foreground mb-6">
                  Start your journey by booking your first flight!
                </p>
                <Button asChild>
                  <Link to="/">Search Flights</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((booking) => {
                  const flight = booking.flight as Flight;
                  return (
                    <div
                      key={booking.id}
                      className="bg-card rounded-xl border border-border shadow-sm hover:shadow-md transition-shadow overflow-hidden"
                    >
                      <div className="p-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          {/* Booking Info */}
                          <div className="flex items-center gap-4">
                            <div className="p-3 rounded-xl bg-primary/10">
                              <Plane className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                              <p className="font-semibold text-foreground">{flight.airline}</p>
                              <p className="text-sm text-muted-foreground">{flight.flight_number}</p>
                            </div>
                          </div>

                          {/* Route */}
                          <div className="flex items-center gap-3 text-center">
                            <div>
                              <p className="font-semibold text-foreground">{formatTime(flight.departure_time)}</p>
                              <p className="text-sm text-muted-foreground">{flight.from_city}</p>
                            </div>
                            <Plane className="h-4 w-4 text-muted-foreground rotate-90" />
                            <div>
                              <p className="font-semibold text-foreground">{formatTime(flight.arrival_time)}</p>
                              <p className="text-sm text-muted-foreground">{flight.to_city}</p>
                            </div>
                          </div>

                          {/* Date */}
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            <span>{formatDate(flight.departure_date)}</span>
                          </div>

                          {/* Status & Price */}
                          <div className="text-right">
                            <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
                              booking.status === 'confirmed'
                                ? 'bg-green-100 text-green-700'
                                : booking.status === 'cancelled'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-yellow-100 text-yellow-700'
                            }`}>
                              {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                            </span>
                            <p className="text-lg font-bold text-primary mt-1">
                              ${Number(booking.total_price).toFixed(2)}
                            </p>
                            <p className="text-xs text-muted-foreground capitalize">{booking.travel_class}</p>
                          </div>
                        </div>

                        {/* Booking Reference */}
                        <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground">Booking Reference</p>
                            <p className="font-mono font-semibold text-foreground">{booking.booking_id}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">Passenger</p>
                            <p className="font-medium text-foreground">{booking.passenger_name}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
