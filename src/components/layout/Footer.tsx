import { Plane, Mail, Phone, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-primary-foreground/10">
                <Plane className="h-5 w-5" />
              </div>
              <span className="font-display font-bold text-xl">SkyBook</span>
            </Link>
            <p className="text-primary-foreground/70 text-sm">
              Your trusted partner for seamless air travel. Book flights with confidence and fly with comfort.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/70">
              <li>
                <Link to="/" className="hover:text-primary-foreground transition-colors">Search Flights</Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-primary-foreground transition-colors">My Bookings</Link>
              </li>
              <li>
                <a href="#" className="hover:text-primary-foreground transition-colors">Travel Guidelines</a>
              </li>
              <li>
                <a href="#" className="hover:text-primary-foreground transition-colors">FAQ</a>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/70">
              <li>
                <a href="#" className="hover:text-primary-foreground transition-colors">Help Center</a>
              </li>
              <li>
                <a href="#" className="hover:text-primary-foreground transition-colors">Cancellation Policy</a>
              </li>
              <li>
                <a href="#" className="hover:text-primary-foreground transition-colors">Terms of Service</a>
              </li>
              <li>
                <a href="#" className="hover:text-primary-foreground transition-colors">Privacy Policy</a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">Contact Us</h4>
            <ul className="space-y-3 text-sm text-primary-foreground/70">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <span>1-800-SKYBOOK</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <span>support@skybook.com</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5" />
                <span>123 Aviation Way<br />New York, NY 10001</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-foreground/10 mt-8 pt-8 text-center text-sm text-primary-foreground/50">
          <p>&copy; {new Date().getFullYear()} SkyBook Airlines. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
