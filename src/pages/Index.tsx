import { Plane, Shield, Clock, CreditCard } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import FlightSearchForm from '@/components/flights/FlightSearchForm';

import losAngelesImg from '@/assets/destination-los-angeles.jpg';
import miamiImg from '@/assets/destination-miami.jpg';
import seattleImg from '@/assets/destination-seattle.jpg';

const Index = () => {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative gradient-hero text-primary-foreground overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-20 animate-float">
            <Plane className="h-32 w-32" />
          </div>
          <div className="absolute bottom-20 left-20 animate-float" style={{ animationDelay: '2s' }}>
            <Plane className="h-24 w-24 rotate-45" />
          </div>
        </div>

        <div className="container mx-auto px-4 py-20 md:py-32 relative">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <h1 className="font-display text-4xl md:text-6xl font-bold mb-6 animate-fade-in">
              Your Journey Begins Here
            </h1>
            <p className="text-xl md:text-2xl text-primary-foreground/80 animate-fade-in" style={{ animationDelay: '0.2s' }}>
              Search, compare, and book flights to destinations worldwide with ease and confidence.
            </p>
          </div>

          <div className="max-w-5xl mx-auto animate-slide-up" style={{ animationDelay: '0.4s' }}>
            <FlightSearchForm />
          </div>
        </div>

        {/* Wave Decoration */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="hsl(var(--background))"/>
          </svg>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Why Choose SkyBook?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              We make booking your next flight simple, secure, and affordable.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard
              icon={<Plane className="h-8 w-8" />}
              title="Wide Selection"
              description="Access thousands of flights from major airlines to find the perfect option for your trip."
            />
            <FeatureCard
              icon={<CreditCard className="h-8 w-8" />}
              title="Best Prices"
              description="Compare prices across airlines to ensure you get the best deal every time."
            />
            <FeatureCard
              icon={<Shield className="h-8 w-8" />}
              title="Secure Booking"
              description="Your payment and personal information are protected with industry-leading security."
            />
            <FeatureCard
              icon={<Clock className="h-8 w-8" />}
              title="24/7 Support"
              description="Our customer support team is always available to help with your travel needs."
            />
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="py-20 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Popular Destinations
            </h2>
            <p className="text-lg text-muted-foreground">
              Explore our most searched flight routes
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <DestinationCard
              city="Los Angeles"
              from="New York"
              price={299}
              image={losAngelesImg}
            />
            <DestinationCard
              city="Miami"
              from="Chicago"
              price={199}
              image={miamiImg}
            />
            <DestinationCard
              city="Seattle"
              from="San Francisco"
              price={149}
              image={seattleImg}
            />
          </div>
        </div>
      </section>
    </Layout>
  );
};

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const FeatureCard = ({ icon, title, description }: FeatureCardProps) => (
  <div className="bg-card rounded-xl p-6 border border-border shadow-sm hover:shadow-md transition-shadow text-center">
    <div className="inline-flex items-center justify-center p-3 rounded-xl bg-primary/10 text-primary mb-4">
      {icon}
    </div>
    <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
    <p className="text-muted-foreground">{description}</p>
  </div>
);

interface DestinationCardProps {
  city: string;
  from: string;
  price: number;
  image: string;
}

const DestinationCard = ({ city, from, price, image }: DestinationCardProps) => (
  <div className="bg-card rounded-xl overflow-hidden border border-border shadow-md hover:shadow-lg transition-all hover:-translate-y-1 cursor-pointer group">
    <div className="h-48 relative overflow-hidden">
      <img 
        src={image} 
        alt={`${city} destination`}
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
    </div>
    <div className="p-6">
      <h3 className="text-xl font-bold text-foreground mb-1">{city}</h3>
      <p className="text-muted-foreground text-sm mb-3">From {from}</p>
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">Starting from</span>
        <span className="text-2xl font-bold text-primary">${price}</span>
      </div>
    </div>
  </div>
);

export default Index;
