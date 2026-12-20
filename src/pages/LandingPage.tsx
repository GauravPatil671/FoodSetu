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
    <div className="min-h-screen bg-[#F6F7F4] text-[#18181B] dark:bg-[#090B0A] dark:text-zinc-100">
      <Navbar />

      <main>
        {/* Hero Section */}
        <section className="mx-auto max-w-7xl px-4 pt-8 pb-12 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#113627] via-[#174834] to-[#D4831D] p-6 text-white shadow-md sm:p-10 lg:p-12">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-amber-200 backdrop-blur-xs">
                  <Leaf size={13} aria-hidden="true" />
                  <span>Bengaluru Surplus Food Network</span>
                </div>

                <h1 className="mt-5 font-[Manrope] text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl">
                  Rescue surplus food{' '}
                  <span className="text-amber-300">before it goes to waste.</span>
                </h1>

                <p className="mt-4 max-w-xl text-base leading-relaxed text-emerald-100/90 sm:text-lg">
                  FoodSetu connects restaurants, hotels, catering services, and
                  canteens directly with verified local NGOs for fast, time-tracked pickup.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Button
                    size="lg"
                    variant="accent"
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
                    className="border-white/25 bg-white/10 text-white hover:bg-white/20 dark:border-white/25 dark:bg-white/10 dark:text-white"
                  >
                    Find Food Donations
                  </Button>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/15 pt-5 text-xs text-emerald-100/80">
                  <span className="font-medium">Explore live portals:</span>
                  <button
                    type="button"
                    onClick={() => handleQuickDemo('donor')}
                    className="inline-flex items-center gap-1 font-semibold text-amber-300 underline-offset-4 hover:underline cursor-pointer"
                  >
                    Donor Dashboard <ArrowRight size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickDemo('ngo')}
                    className="inline-flex items-center gap-1 font-semibold text-amber-300 underline-offset-4 hover:underline cursor-pointer"
                  >
                    NGO Dashboard <ArrowRight size={13} />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-2xl border border-white/20 bg-black/20 shadow-xl backdrop-blur-xs">
                  <img
                    src="/images/hero-foodsetu.jpg"
                    alt="Restaurant kitchen staff handing over neatly packed surplus meal containers to an NGO volunteer"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <div className="grid grid-cols-3 divide-x divide-white/15 border-t border-white/15 bg-[#122D22]/90">
                    <div className="p-3.5">
                      <p className="text-xs font-bold text-white">Fast Listing</p>
                      <p className="mt-0.5 text-[11px] text-emerald-200/80">Under 2 mins</p>
                    </div>
                    <div className="p-3.5">
                      <p className="text-xs font-bold text-white">Local Pickup</p>
                      <p className="mt-0.5 text-[11px] text-emerald-200/80">Verified NGOs</p>
                    </div>
                    <div className="p-3.5">
                      <p className="text-xs font-bold text-white">Deadline Safe</p>
                      <p className="mt-0.5 text-[11px] text-emerald-200/80">Time-tracked</p>
                    </div>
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
          className="py-12 sm:py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-[#166534] dark:text-emerald-400">
                Simple 3-Step Workflow
              </p>
              <h2
                id="how-it-works-heading"
                className="mt-2 font-[Manrope] text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50"
              >
                How FoodSetu Works
              </h2>
              <p className="mt-3 text-base text-zinc-600 dark:text-zinc-400">
                From kitchen surplus to community dining tables in three coordinated steps.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {[
                {
                  step: '01',
                  title: 'Donate',
                  subtitle: 'Food establishments list their surplus food.',
                  desc: 'Restaurants, hotels, bakeries, and college canteens post available quantities, preparation times, pickup location, and collection deadlines.',
                  icon: <PackagePlus size={22} />,
                  accent: 'bg-[#122D22] text-white',
                },
                {
                  step: '02',
                  title: 'Connect',
                  subtitle: 'NGOs discover and claim available donations.',
                  desc: 'Nearby charitable trusts and community kitchens filter listings by food category, location, and urgency, then claim batches with one click.',
                  icon: <HeartHandshake size={22} />,
                  accent: 'bg-[#F59E0B] text-zinc-950',
                },
                {
                  step: '03',
                  title: 'Collect',
                  subtitle: 'Recipient organizations collect the food.',
                  desc: 'Volunteers arrive before the collection deadline, confirm pickup, and distribute wholesome meals safely to communities in need.',
                  icon: <Truck size={22} />,
                  accent: 'bg-[#166534] text-white',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-2xs transition-colors hover:border-stone-300 dark:border-zinc-800 dark:bg-[#111513] dark:hover:border-zinc-700"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${item.accent}`}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span className="font-[Manrope] text-2xl font-extrabold text-zinc-200 dark:text-zinc-800">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-5 font-[Manrope] text-lg font-bold text-zinc-900 dark:text-zinc-100">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-[#166534] dark:text-emerald-400">
                    {item.subtitle}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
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
          className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
        >
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-widest text-[#166534] dark:text-emerald-400">
                Why FoodSetu
              </p>
              <h2
                id="why-foodsetu-heading"
                className="mt-2 font-[Manrope] text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50"
              >
                Bridging Surplus Kitchens and Local Communities
              </h2>
              <p className="mt-4 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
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

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {[
                {
                  title: 'Reduce Avoidable Food Waste',
                  desc: 'Divert safe, unserved meals and fresh groceries away from landfills before freshness windows expire.',
                  icon: <Leaf size={19} />,
                },
                {
                  title: 'Support Local Communities',
                  desc: 'Equip shelters, hostels, and charitable kitchens with reliable, nutritious daily food supplies.',
                  icon: <Users size={19} />,
                },
                {
                  title: 'Make Redistribution Easier',
                  desc: 'Replace scattered phone calls and spreadsheets with clear availability statuses and pickup deadlines.',
                  icon: <Sparkles size={19} />,
                },
                {
                  title: 'Build Donor–NGO Connections',
                  desc: 'Foster transparent, recurring partnerships between local hospitality businesses and verified NGOs.',
                  icon: <HeartHandshake size={19} />,
                },
              ].map((pillar) => (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-2xs transition-colors hover:border-stone-300 dark:border-zinc-800 dark:bg-[#111513] dark:hover:border-zinc-700"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-[#166534] dark:bg-emerald-950/60 dark:text-emerald-400">
                    {pillar.icon}
                  </div>
                  <h3 className="mt-4 font-[Manrope] text-base font-bold text-zinc-900 dark:text-zinc-100">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {pillar.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-[#113627] via-[#174834] to-[#D4831D] px-6 py-10 text-white shadow-md sm:px-12 sm:py-14">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <h2 className="font-[Manrope] text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Ready to rescue surplus food in your neighborhood?
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-emerald-100/90 sm:text-base">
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
                    className="border-white/25 bg-white/10 text-white hover:bg-white/20 dark:border-white/25 dark:bg-white/10 dark:text-white"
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
