import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Calendar, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';

const popularCities = [
  'New York', 'Los Angeles', 'Chicago', 'Miami', 'San Francisco',
  'Seattle', 'Boston', 'Washington DC', 'Denver', 'Las Vegas',
  'Houston', 'Dallas'
];

const FlightSearchForm = () => {
  const navigate = useNavigate();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!from.trim()) {
      toast({
        title: 'Missing departure city',
        description: 'Please enter where you\'re flying from.',
        variant: 'destructive',
      });
      return;
    }

    if (!to.trim()) {
      toast({
        title: 'Missing destination',
        description: 'Please enter where you\'re flying to.',
        variant: 'destructive',
      });
      return;
    }

    if (!date) {
      toast({
        title: 'Missing travel date',
        description: 'Please select your travel date.',
        variant: 'destructive',
      });
      return;
    }

    const params = new URLSearchParams({ from, to, date });
    navigate(`/search?${params.toString()}`);
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="bg-card rounded-2xl shadow-xl p-6 md:p-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6">
          {/* From */}
          <div className="space-y-2">
            <Label htmlFor="from" className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              From
            </Label>
            <Input
              id="from"
              type="text"
              placeholder="Departure city"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              list="from-cities"
              className="h-12 text-lg"
            />
            <datalist id="from-cities">
              {popularCities.map(city => (
                <option key={city} value={city} />
              ))}
            </datalist>
          </div>

          {/* To */}
          <div className="space-y-2">
            <Label htmlFor="to" className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              To
            </Label>
            <Input
              id="to"
              type="text"
              placeholder="Destination city"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              list="to-cities"
              className="h-12 text-lg"
            />
            <datalist id="to-cities">
              {popularCities.filter(c => c !== from).map(city => (
                <option key={city} value={city} />
              ))}
            </datalist>
          </div>

          {/* Date */}
          <div className="space-y-2">
            <Label htmlFor="date" className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-4 w-4" />
              Travel Date
            </Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              min={today}
              className="h-12 text-lg"
            />
          </div>

          {/* Search Button */}
          <div className="flex items-end">
            <Button type="submit" variant="hero" size="xl" className="w-full">
              <Search className="h-5 w-5" />
              Search Flights
              <ArrowRight className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
};

export default FlightSearchForm;
