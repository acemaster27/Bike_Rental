import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SearchBar from '../../components/shared/SearchBar';
import BikeCard from '../../components/shared/BikeCard';
import GlassCard from '../../components/ui/GlassCard';
import Button from '../../components/ui/Button';
import { bikes as bikesApi } from '../../api';
import { CardSkeleton } from '../../components/ui/Spinner';

export default function LandingPage() {
  const [featuredBikes, setFeaturedBikes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBikes = async () => {
      try {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(9, 0, 0, 0);
        const data = await bikesApi.getAvailable({
          startTime: tomorrow.toISOString(),
          durationType: 'DAY',
        });
        setFeaturedBikes(data.bikes?.slice(0, 4) || []);
      } catch {
        setFeaturedBikes([]);
      } finally {
        setLoading(false);
      }
    };
    fetchBikes();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative gradient-hero text-white overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-snap-yellow/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-cyan-frost/5 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-snap-yellow/3 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-28">
          <div className="text-center max-w-3xl mx-auto mb-12 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-1.5 rounded-full text-sm font-medium mb-6 backdrop-blur-sm border border-white/10">
              <span className="w-2 h-2 bg-cyan-frost rounded-full animate-pulse" />
              Now in Ranchi
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black mb-6 leading-tight">
              Own the Road,
              <br />
              <span className="gradient-text">Rent the Ride</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-300 max-w-xl mx-auto">
              Premium two-wheeler rentals in Ranchi. Book in seconds, ride in minutes.
              Starting from just ₹299.
            </p>
          </div>

          {/* Search Bar */}
          <div className="max-w-4xl mx-auto animate-fade-in-up stagger-2 opacity-0">
            <div className="glass rounded-2xl p-6">
              <SearchBar layout="horizontal" />
            </div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 60V30C240 0 480 0 720 30C960 60 1200 60 1440 30V60H0Z" className="fill-white dark:fill-black" />
          </svg>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3">
            How It Works
          </h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
            Three simple steps to your perfect ride
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              step: '01',
              title: 'Search & Select',
              desc: 'Choose your location, dates, and browse our fleet of well-maintained bikes.',
              icon: '🔍',
            },
            {
              step: '02',
              title: 'Book & Pay',
              desc: 'Complete your booking with secure payment. Add helmets and accessories.',
              icon: '💳',
            },
            {
              step: '03',
              title: 'Ride & Enjoy',
              desc: 'Pick up your bike from our hub and hit the road. Return when done!',
              icon: '🏍️',
            },
          ].map((item, i) => (
            <GlassCard key={i} className="text-center relative overflow-hidden group">
              <div className="absolute -top-8 -right-8 text-8xl font-black text-gray-100 dark:text-gray-800 group-hover:text-snap-yellow/10 transition-colors duration-500">
                {item.step}
              </div>
              <div className="relative">
                <div className="text-4xl mb-4">{item.icon}</div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{item.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{item.desc}</p>
              </div>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* Featured Bikes */}
      <section className="py-20 bg-gray-50 dark:bg-gray-950 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2">
                Featured Rides
              </h2>
              <p className="text-gray-500 dark:text-gray-400">Popular bikes available right now</p>
            </div>
            <Link to="/bikes">
              <Button variant="ghost">View All →</Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {loading
              ? Array(4).fill(0).map((_, i) => <CardSkeleton key={i} />)
              : featuredBikes.map(bike => (
                  <BikeCard key={bike.id} bike={bike} />
                ))
            }
            {!loading && featuredBikes.length === 0 && (
              <div className="col-span-full text-center py-12 text-gray-400">
                <p>No bikes available at the moment. Check back soon!</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Locations */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3">
            Our Locations in Ranchi
          </h2>
          <p className="text-gray-500 dark:text-gray-400">Pick up and drop at any of our hubs</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { name: 'Lalpur Hub', address: 'Near Lalpur Chowk, Ranchi', timing: '7 AM - 10 PM', bikes: '15+ bikes' },
            { name: 'Kanke Road Hub', address: 'Near RIMS, Kanke Road', timing: '7 AM - 10 PM', bikes: '20+ bikes' },
            { name: 'Station Hub', address: 'Railway Station Road', timing: '6 AM - 11 PM', bikes: '10+ bikes' },
          ].map((hub, i) => (
            <GlassCard key={i} className="flex items-start gap-4">
              <div className="w-12 h-12 bg-snap-yellow/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-snap-yellow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-1">{hub.name}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{hub.address}</p>
                <div className="flex items-center gap-3 text-xs text-gray-400">
                  <span>🕐 {hub.timing}</span>
                  <span>🏍️ {hub.bikes}</span>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto gradient-yellow rounded-3xl p-10 sm:p-14 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMwMDAiIGZpbGwtb3BhY2l0eT0iLjAzIj48cGF0aCBkPSJNMzYgMzRoLTJ2LTRoMnYtNGgydjRoNHYyaC00djRoLTJ2LTR6bS0yMiAwaDJ2NGgtMnY0aC0ydi00aC00di0yaDR2LTRoMnY0em00NC0yMGgydjRoLTJ2NGgtMnYtNGgtNHYtMmg0di00aDJ2NHoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30" />
          <div className="relative">
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-4">
              Ready to Hit the Road?
            </h2>
            <p className="text-lg text-gray-800 mb-8 max-w-lg mx-auto">
              Join hundreds of riders in Ranchi who trust Snap Rides for their daily commute and weekend adventures.
            </p>
            <Link to="/bikes">
              <Button variant="secondary" size="xl">
                Browse Available Bikes
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
