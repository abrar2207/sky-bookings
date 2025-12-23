import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Pencil, Trash2, Plane, Shield, Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Layout from '@/components/layout/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Flight } from '@/types/database';
import { toast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const Admin = () => {
  const navigate = useNavigate();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingFlight, setEditingFlight] = useState<Flight | null>(null);
  const [formData, setFormData] = useState({
    airline: '',
    flight_number: '',
    from_city: '',
    to_city: '',
    departure_date: '',
    departure_time: '',
    arrival_time: '',
    economy_price: '',
    business_price: '',
    first_class_price: '',
    economy_seats: '',
    business_seats: '',
    first_class_seats: '',
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
      return;
    }
    if (!authLoading && user && !isAdmin) {
      toast({
        title: 'Access Denied',
        description: 'You do not have permission to access the admin panel.',
        variant: 'destructive',
      });
      navigate('/');
      return;
    }
  }, [user, isAdmin, authLoading, navigate]);

  useEffect(() => {
    if (isAdmin) {
      fetchFlights();
    }
  }, [isAdmin]);

  const fetchFlights = async () => {
    try {
      const { data, error } = await supabase
        .from('flights')
        .select('*')
        .order('departure_date', { ascending: true });

      if (error) throw error;
      setFlights((data as Flight[]) || []);
    } catch (error) {
      console.error('Error fetching flights:', error);
    } finally {
      setLoading(false);
    }
  };

  const openAddDialog = () => {
    setEditingFlight(null);
    setFormData({
      airline: '',
      flight_number: '',
      from_city: '',
      to_city: '',
      departure_date: '',
      departure_time: '',
      arrival_time: '',
      economy_price: '',
      business_price: '',
      first_class_price: '',
      economy_seats: '100',
      business_seats: '30',
      first_class_seats: '10',
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (flight: Flight) => {
    setEditingFlight(flight);
    setFormData({
      airline: flight.airline,
      flight_number: flight.flight_number,
      from_city: flight.from_city,
      to_city: flight.to_city,
      departure_date: flight.departure_date,
      departure_time: flight.departure_time,
      arrival_time: flight.arrival_time,
      economy_price: String(flight.economy_price),
      business_price: String(flight.business_price),
      first_class_price: String(flight.first_class_price),
      economy_seats: String(flight.economy_seats),
      business_seats: String(flight.business_seats),
      first_class_seats: String(flight.first_class_seats),
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const flightData = {
      airline: formData.airline,
      flight_number: formData.flight_number,
      from_city: formData.from_city,
      to_city: formData.to_city,
      departure_date: formData.departure_date,
      departure_time: formData.departure_time,
      arrival_time: formData.arrival_time,
      economy_price: parseFloat(formData.economy_price),
      business_price: parseFloat(formData.business_price),
      first_class_price: parseFloat(formData.first_class_price),
      economy_seats: parseInt(formData.economy_seats),
      business_seats: parseInt(formData.business_seats),
      first_class_seats: parseInt(formData.first_class_seats),
    };

    try {
      if (editingFlight) {
        const { error } = await supabase
          .from('flights')
          .update(flightData)
          .eq('id', editingFlight.id);

        if (error) throw error;
        toast({ title: 'Flight updated successfully' });
      } else {
        const { error } = await supabase.from('flights').insert(flightData);

        if (error) throw error;
        toast({ title: 'Flight added successfully' });
      }

      setIsDialogOpen(false);
      fetchFlights();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this flight?')) return;

    try {
      const { error } = await supabase.from('flights').delete().eq('id', id);

      if (error) throw error;
      toast({ title: 'Flight deleted successfully' });
      fetchFlights();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  if (authLoading || loading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-8 w-8 text-primary animate-spin" />
        </div>
      </Layout>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="bg-primary text-primary-foreground py-12">
          <div className="container mx-auto px-4">
            <div className="flex items-center gap-3 mb-2">
              <Shield className="h-8 w-8" />
              <h1 className="font-display text-3xl font-bold">Admin Panel</h1>
            </div>
            <p className="text-primary-foreground/80">Manage flights and bookings</p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">Flight Management</h2>
            <Button onClick={openAddDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Add Flight
            </Button>
          </div>

          {/* Flights Table */}
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Flight</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Route</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Date</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Time</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Prices</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Seats</th>
                    <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {flights.map((flight) => (
                    <tr key={flight.id} className="hover:bg-muted/50">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <Plane className="h-5 w-5 text-primary" />
                          <div>
                            <p className="font-medium text-foreground">{flight.airline}</p>
                            <p className="text-sm text-muted-foreground">{flight.flight_number}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-foreground">{flight.from_city} → {flight.to_city}</p>
                      </td>
                      <td className="px-4 py-4 text-foreground">{flight.departure_date}</td>
                      <td className="px-4 py-4 text-foreground">
                        {flight.departure_time} - {flight.arrival_time}
                      </td>
                      <td className="px-4 py-4 text-sm">
                        <p>E: ${flight.economy_price}</p>
                        <p>B: ${flight.business_price}</p>
                        <p>F: ${flight.first_class_price}</p>
                      </td>
                      <td className="px-4 py-4 text-sm">
                        <p>E: {flight.economy_seats}</p>
                        <p>B: {flight.business_seats}</p>
                        <p>F: {flight.first_class_seats}</p>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(flight)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(flight.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Add/Edit Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingFlight ? 'Edit Flight' : 'Add New Flight'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="airline">Airline</Label>
                  <Input
                    id="airline"
                    value={formData.airline}
                    onChange={(e) => setFormData({ ...formData, airline: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="flight_number">Flight Number</Label>
                  <Input
                    id="flight_number"
                    value={formData.flight_number}
                    onChange={(e) => setFormData({ ...formData, flight_number: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="from_city">From City</Label>
                  <Input
                    id="from_city"
                    value={formData.from_city}
                    onChange={(e) => setFormData({ ...formData, from_city: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="to_city">To City</Label>
                  <Input
                    id="to_city"
                    value={formData.to_city}
                    onChange={(e) => setFormData({ ...formData, to_city: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="departure_date">Departure Date</Label>
                  <Input
                    id="departure_date"
                    type="date"
                    value={formData.departure_date}
                    onChange={(e) => setFormData({ ...formData, departure_date: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="departure_time">Departure Time</Label>
                  <Input
                    id="departure_time"
                    type="time"
                    value={formData.departure_time}
                    onChange={(e) => setFormData({ ...formData, departure_time: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="arrival_time">Arrival Time</Label>
                  <Input
                    id="arrival_time"
                    type="time"
                    value={formData.arrival_time}
                    onChange={(e) => setFormData({ ...formData, arrival_time: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <h3 className="font-medium text-foreground mb-3">Pricing</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="economy_price">Economy ($)</Label>
                    <Input
                      id="economy_price"
                      type="number"
                      step="0.01"
                      value={formData.economy_price}
                      onChange={(e) => setFormData({ ...formData, economy_price: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="business_price">Business ($)</Label>
                    <Input
                      id="business_price"
                      type="number"
                      step="0.01"
                      value={formData.business_price}
                      onChange={(e) => setFormData({ ...formData, business_price: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="first_class_price">First Class ($)</Label>
                    <Input
                      id="first_class_price"
                      type="number"
                      step="0.01"
                      value={formData.first_class_price}
                      onChange={(e) => setFormData({ ...formData, first_class_price: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <h3 className="font-medium text-foreground mb-3">Seat Availability</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="economy_seats">Economy Seats</Label>
                    <Input
                      id="economy_seats"
                      type="number"
                      value={formData.economy_seats}
                      onChange={(e) => setFormData({ ...formData, economy_seats: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="business_seats">Business Seats</Label>
                    <Input
                      id="business_seats"
                      type="number"
                      value={formData.business_seats}
                      onChange={(e) => setFormData({ ...formData, business_seats: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="first_class_seats">First Class Seats</Label>
                    <Input
                      id="first_class_seats"
                      type="number"
                      value={formData.first_class_seats}
                      onChange={(e) => setFormData({ ...formData, first_class_seats: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingFlight ? 'Update Flight' : 'Add Flight'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default Admin;
