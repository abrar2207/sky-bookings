import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CreditCard, ArrowLeft, Lock, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Layout from '@/components/layout/Layout';
import { useBooking } from '@/contexts/BookingContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

const Payment = () => {
  const navigate = useNavigate();
  const { bookingData, clearBooking } = useBooking();
  const { user } = useAuth();
  
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    if (!bookingData.flight || !bookingData.passengerName) {
      navigate('/');
      return;
    }
  }, [user, bookingData, navigate]);

  if (!bookingData.flight) {
    return null;
  }

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    return parts.length ? parts.join(' ') : value;
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const generateBookingId = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = 'SKY';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const handlePayment = async () => {
    // Validate inputs
    if (cardNumber.replace(/\s/g, '').length < 16) {
      toast({
        title: 'Invalid card number',
        description: 'Please enter a valid 16-digit card number.',
        variant: 'destructive',
      });
      return;
    }

    if (expiry.length < 5) {
      toast({
        title: 'Invalid expiry date',
        description: 'Please enter a valid expiry date (MM/YY).',
        variant: 'destructive',
      });
      return;
    }

    if (cvv.length < 3) {
      toast({
        title: 'Invalid CVV',
        description: 'Please enter a valid CVV.',
        variant: 'destructive',
      });
      return;
    }

    setProcessing(true);

    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));

    try {
      const bookingId = generateBookingId();

      const { error } = await supabase.from('bookings').insert({
        booking_id: bookingId,
        user_id: user!.id,
        flight_id: bookingData.flight!.id,
        travel_class: bookingData.travelClass,
        total_price: bookingData.totalPrice,
        passenger_name: bookingData.passengerName,
        status: 'confirmed',
      });

      if (error) throw error;

      // Navigate to confirmation
      navigate(`/confirmation?bookingId=${bookingId}`);
      clearBooking();

    } catch (error: any) {
      toast({
        title: 'Booking failed',
        description: error.message || 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="bg-primary text-primary-foreground py-8">
          <div className="container mx-auto px-4">
            <Button variant="ghost" asChild className="mb-4 text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10">
              <Link to="/booking">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Booking
              </Link>
            </Button>
            <h1 className="font-display text-3xl font-bold">Secure Payment</h1>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          <div className="max-w-xl mx-auto">
            <div className="bg-card rounded-xl border border-border p-6 mb-6">
              <div className="flex items-center gap-2 mb-6">
                <Lock className="h-5 w-5 text-primary" />
                <span className="text-sm text-muted-foreground">Your payment is secured with 256-bit encryption</span>
              </div>

              <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                Payment Details
              </h2>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="cardNumber">Card Number</Label>
                  <Input
                    id="cardNumber"
                    type="text"
                    placeholder="1234 5678 9012 3456"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                    maxLength={19}
                    className="h-12"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="expiry">Expiry Date</Label>
                    <Input
                      id="expiry"
                      type="text"
                      placeholder="MM/YY"
                      value={expiry}
                      onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                      maxLength={5}
                      className="h-12"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cvv">CVV</Label>
                    <Input
                      id="cvv"
                      type="text"
                      placeholder="123"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.replace(/[^0-9]/g, ''))}
                      maxLength={4}
                      className="h-12"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="bg-card rounded-xl border border-border p-6 mb-6">
              <h2 className="text-lg font-semibold text-foreground mb-4">Order Summary</h2>
              
              <div className="space-y-3">
                <div className="flex justify-between text-muted-foreground">
                  <span>Flight</span>
                  <span>{bookingData.flight.flight_number}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Route</span>
                  <span>{bookingData.flight.from_city} → {bookingData.flight.to_city}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Class</span>
                  <span className="capitalize">{bookingData.travelClass}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Passenger</span>
                  <span>{bookingData.passengerName}</span>
                </div>
                <div className="border-t border-border pt-3">
                  <div className="flex justify-between text-lg font-bold text-foreground">
                    <span>Total Amount</span>
                    <span className="text-primary">${bookingData.totalPrice.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            <Button
              onClick={handlePayment}
              variant="hero"
              size="xl"
              className="w-full"
              disabled={processing}
            >
              {processing ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Processing Payment...
                </>
              ) : (
                <>
                  <Lock className="h-5 w-5" />
                  Pay ${bookingData.totalPrice.toFixed(2)}
                </>
              )}
            </Button>

            <p className="text-center text-sm text-muted-foreground mt-4">
              This is a demo payment. No real charges will be made.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Payment;
