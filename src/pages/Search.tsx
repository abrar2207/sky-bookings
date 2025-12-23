import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Plane, ArrowLeft, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Layout from '@/components/layout/Layout';
import FlightCard from '@/components/flights/FlightCard';
import { supabase } from '@/integrations/supabase/client';
import { Flight } from '@/types/database';

const Search = () => {
  const [searchParams] = useSearchParams();
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const from = searchParams.get('from') || '';
  const to = searchParams.get('to') || '';
  const date = searchParams.get('date') || '';

  useEffect(() => {
    const fetchFlights = async () => {
      setLoading(true);
      setError(null);

      try {
        // Fetch all flights without filters
        const { data, error: fetchError } = await supabase
          .from('flights')
          .select('*')
          .order('departure_date', { ascending: true })
          .order('departure_time', { ascending: true });

        if (fetchError) throw fetchError;

        setFlights((data as Flight[]) || []);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch flights');
      } finally {
        setLoading(false);
      }
    };

    fetchFlights();
  }, [from, to, date]);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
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
        <div className="bg-primary text-primary-foreground py-12">
          <div className="container mx-auto px-4">
            <Button variant="ghost" asChild className="mb-4 text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10">
              <Link to="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Search
              </Link>
            </Button>
            
            <div className="flex items-center gap-4 mb-2">
              <h1 className="font-display text-3xl md:text-4xl font-bold">
                {from} <Plane className="inline h-6 w-6 mx-2 rotate-90" /> {to}
              </h1>
            </div>
            <p className="text-primary-foreground/80 text-lg">
              {formatDate(date)}
            </p>
          </div>
        </div>

        {/* Results */}
        <div className="container mx-auto px-4 py-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
              <p className="text-muted-foreground text-lg">Searching for flights...</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <AlertCircle className="h-12 w-12 text-destructive mb-4" />
              <h2 className="text-xl font-semibold text-foreground mb-2">Error loading flights</h2>
              <p className="text-muted-foreground mb-4">{error}</p>
              <Button asChild>
                <Link to="/">Try Again</Link>
              </Button>
            </div>
          ) : flights.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Plane className="h-16 w-16 text-muted-foreground/50 mb-4" />
              <h2 className="text-2xl font-semibold text-foreground mb-2">No flights found</h2>
              <p className="text-muted-foreground mb-6 max-w-md">
                We couldn't find any flights matching your search criteria. Try adjusting your dates or destinations.
              </p>
              <Button asChild>
                <Link to="/">Modify Search</Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-6">
                <p className="text-muted-foreground">
                  <span className="font-semibold text-foreground">{flights.length}</span> flights found
                </p>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {flights.map((flight) => (
                  <FlightCard key={flight.id} flight={flight} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Search;
