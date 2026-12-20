import React, { useEffect } from 'react';
import {
  ArrowRight,
  HeartHandshake,
  Leaf,
  PackagePlus,
  Search,
  Sparkles,
  Truck,
  Users,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { Button } from '../components/ui/Button';
import { useApp } from '../context/AppContext';

export const LandingPage: React.FC = () => {
  const { currentUser, demoLogin } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.replace('#', ''));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location.hash]);

  const handleDonateCta = () => {
    if (currentUser?.accountType === 'donor') {
      navigate('/donor/add');
    } else {
      navigate('/register?role=donor');
    }
  };

  const handleFindFoodCta = () => {
    if (currentUser?.accountType === 'ngo') {
      navigate('/ngo/browse');
    } else {
      navigate('/register?role=ngo');
    }
  };

  const handleQuickDemo = async (role: 'donor' | 'ngo') => {
    await demoLogin(role);
    navigate(role === 'donor' ? '/donor' : '/ngo');
  };

  return (
    <div className="min-h-screen bg-[#F8FAF7] text-[#202820]">
      <Navbar />

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-stone-200/80 bg-white dark:border-zinc-800 dark:bg-[#0D100E]">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-md border border-emerald-800/20 bg-emerald-50/70 px-2.5 py-1 text-xs font-semibold text-[#166534] dark:border-emerald-500/25 dark:bg-emerald-950/50 dark:text-emerald-300">
                <Leaf size={13} aria-hidden="true" />
                <span>Bengaluru Surplus Food Network</span>
              </div>

              <h1 className="mt-5 font-[Manrope] text-4xl font-extrabold leading-[1.08] tracking-tight text-zinc-900 sm:text-5xl lg:text-[3.35rem] dark:text-zinc-50">
                <span className="block">Rescue surplus food</span>
                <span className="block text-[#166534] dark:text-emerald-400">before it goes to waste.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">
                FoodSetu connects restaurants, hotels, catering services, and
                canteens directly with verified local NGOs for fast, time-tracked pickup.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  size="lg"
                  variant="primary"
                  onClick={handleDonateCta}
                  leftIcon={<PackagePlus size={18} />}
                >
                  Donate Surplus Food
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={handleFindFoodCta}
                  leftIcon={<Search size={18} />}
                >
                  Find Food Donations
                </Button>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-stone-100 pt-5 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <span className="font-medium">Explore live portals:</span>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('donor')}
                  className="inline-flex items-center gap-1 font-semibold text-[#166534] underline-offset-4 hover:underline cursor-pointer dark:text-emerald-400"
                >
                  Donor Dashboard <ArrowRight size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('ngo')}
                  className="inline-flex items-center gap-1 font-semibold text-[#166534] underline-offset-4 hover:underline cursor-pointer dark:text-emerald-400"
                >
                  NGO Dashboard <ArrowRight size={13} />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-xl border border-stone-200 bg-stone-50 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                <img
                  src="/images/hero-foodsetu.jpg"
                  alt="Restaurant kitchen staff handing over neatly packed surplus meal containers to an NGO volunteer"
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="grid grid-cols-3 divide-x divide-stone-200 border-t border-stone-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#111513]">
                  <div className="p-3.5">
                    <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">Fast Listing</p>
                    <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">Under 2 mins</p>
                  </div>
                  <div className="p-3.5">
                    <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">Local Pickup</p>
                    <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">Verified NGOs</p>
                  </div>
                  <div className="p-3.5">
                    <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">Deadline Safe</p>
                    <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">Time-tracked</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section
          id="how-it-works"
          aria-labelledby="how-it-works-heading"
          className="border-y border-[#202820]/6 bg-white py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-[#176B45]">
                Simple 3-Step Workflow
              </p>
              <h2
                id="how-it-works-heading"
                className="mt-2 font-[Manrope] text-3xl font-extrabold tracking-tight text-[#202820] sm:text-4xl"
              >
                How FoodSetu Works
              </h2>
              <p className="mt-3 text-base text-[#202820]/70">
                From kitchen surplus to community dining tables in three coordinated steps.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {[
                {
                  step: '01',
                  title: 'Donate',
                  subtitle: 'Food establishments list their surplus food.',
                  desc: 'Restaurants, hotels, bakeries, and college canteens post available quantities, preparation times, pickup location, and collection deadlines.',
                  icon: <PackagePlus size={24} />,
                  accent: 'bg-[#176B45] text-white',
                },
                {
                  step: '02',
                  title: 'Connect',
                  subtitle: 'NGOs discover and claim available donations.',
                  desc: 'Nearby charitable trusts and community kitchens filter listings by food category, location, and urgency, then claim batches with one click.',
                  icon: <HeartHandshake size={24} />,
                  accent: 'bg-[#F4A340] text-[#202820]',
                },
                {
                  step: '03',
                  title: 'Collect',
                  subtitle: 'Recipient organizations collect the food.',
                  desc: 'Volunteers arrive before the collection deadline, confirm pickup, and distribute wholesome meals safely to communities in need.',
                  icon: <Truck size={24} />,
                  accent: 'bg-[#4CAF78] text-white',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="relative rounded-2xl bg-[#F8FAF7] p-7 ring-1 ring-[#202820]/8 transition-all duration-150 hover:bg-white hover:shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl shadow-xs ${item.accent}`}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span className="font-[Manrope] text-3xl font-extrabold text-[#202820]/12">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-5 font-[Manrope] text-xl font-bold text-[#202820]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm font-semibold text-[#176B45]">
                    {item.subtitle}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#202820]/70">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why FoodSetu Section */}
        <section
          id="about-us"
          aria-labelledby="why-foodsetu-heading"
          className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
        >
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-widest text-[#176B45]">
                Why FoodSetu
              </p>
              <h2
                id="why-foodsetu-heading"
                className="mt-2 font-[Manrope] text-3xl font-extrabold tracking-tight text-[#202820] sm:text-4xl"
              >
                Bridging Surplus Kitchens and Local Communities
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#202820]/70">
                Every day, edible prepared meals, fresh produce, and baked goods go unused
                simply because coordinating last-mile pickup takes too long. FoodSetu removes
                the friction.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/register">
                  <Button variant="primary" size="lg" rightIcon={<ArrowRight size={17} />}>
                    Join FoodSetu Today
                  </Button>
                </Link>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              {[
                {
                  title: 'Reduce Avoidable Food Waste',
                  desc: 'Divert safe, unserved meals and fresh groceries away from landfills before freshness windows expire.',
                  icon: <Leaf size={20} />,
                },
                {
                  title: 'Support Local Communities',
                  desc: 'Equip shelters, hostels, and charitable kitchens with reliable, nutritious daily food supplies.',
                  icon: <Users size={20} />,
                },
                {
                  title: 'Make Redistribution Easier',
                  desc: 'Replace scattered phone calls and spreadsheets with clear availability statuses and pickup deadlines.',
                  icon: <Sparkles size={20} />,
                },
                {
                  title: 'Build Donor–NGO Connections',
                  desc: 'Foster transparent, recurring partnerships between local hospitality businesses and verified NGOs.',
                  icon: <HeartHandshake size={20} />,
                },
              ].map((pillar) => (
                <div
                  key={pillar.title}
                  className="rounded-2xl bg-white p-6 shadow-xs ring-1 ring-[#202820]/8 transition-all hover:shadow-md"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#4CAF78]/15 text-[#176B45]">
                    {pillar.icon}
                  </div>
                  <h3 className="mt-4 font-[Manrope] text-lg font-bold text-[#202820]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#202820]/70">
                    {pillar.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-3xl bg-[#176B45] px-6 py-10 text-white shadow-xl sm:px-12 sm:py-14">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <h2 className="font-[Manrope] text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Ready to rescue surplus food in your neighborhood?
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-white/85 sm:text-base">
                  Create a Donor or NGO account in seconds, or launch either portal directly
                  to test the complete donation-to-collection workflow.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link to="/register?role=donor">
                  <Button variant="accent" size="lg">
                    Register as Donor
                  </Button>
                </Link>
                <Link to="/register?role=ngo">
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-white/25 bg-white/10 text-white hover:bg-white/20"
                  >
                    Register as NGO
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
