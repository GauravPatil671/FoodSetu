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
        <section className="relative flex min-h-[540px] w-full items-center overflow-hidden bg-[#091C14] sm:min-h-[600px] lg:min-h-[640px]">
          {/* Background Photograph */}
          <img
            src="/images/hero-community.webp"
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            decoding="async"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[52%_68%] sm:object-[56%_62%] lg:object-[58%_58%]"
          />
          {/* Forest-Green Contrast Overlays */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#091C14]/88 via-[#0E2B1F]/72 to-[#091C14]/80 sm:bg-gradient-to-r sm:from-[#091C14]/92 sm:via-[#0E2B1F]/68 sm:to-[#091C14]/25"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#091C14]/65 via-transparent to-[#091C14]/25"
          />

          <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/30 bg-[#0D2B1F]/75 px-3.5 py-1.5 text-xs font-semibold text-emerald-200 backdrop-blur-sm">
                <Leaf size={13} className="text-emerald-400" aria-hidden="true" />
                <span>Surplus Food Network</span>
              </div>

              <h1 className="mt-5 font-[Manrope] text-[2rem] font-extrabold leading-[1.1] tracking-tight text-white drop-shadow-sm sm:text-5xl lg:text-6xl">
                A Little Food Can{' '}
                <span className="text-emerald-300">Make a Big Difference.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-100/95 drop-shadow-sm sm:text-lg">
                FoodSetu connects restaurants, hotels, catering services, and
                canteens directly with verified local NGOs for fast, time-tracked pickup.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  size="lg"
                  variant="accent"
                  onClick={handleDonateCta}
                  leftIcon={<PackagePlus size={18} />}
                  className="shadow-lg"
                >
                  Donate Surplus Food
                </Button>
                <Button
                  size="lg"
                  variant="primary"
                  onClick={handleFindFoodCta}
                  leftIcon={<Search size={18} />}
                  className="border border-emerald-300/40 bg-[#14532D] text-white shadow-lg hover:bg-[#166534]"
                >
                  Find Food Donations
                </Button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/20 pt-5 text-xs text-zinc-100/90">
                <span className="font-medium">Explore live portals:</span>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('donor')}
                  className="inline-flex items-center gap-1 font-semibold text-emerald-300 underline-offset-4 hover:text-emerald-200 hover:underline cursor-pointer"
                >
                  Donor Dashboard <ArrowRight size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('ngo')}
                  className="inline-flex items-center gap-1 font-semibold text-emerald-300 underline-offset-4 hover:text-emerald-200 hover:underline cursor-pointer"
                >
                  NGO Dashboard <ArrowRight size={13} />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Global Reality / Impact Statement Section */}
        <section
          aria-labelledby="food-insecurity-heading"
          className="mx-auto max-w-7xl px-4 pt-12 pb-4 sm:px-6 sm:pt-16 lg:px-8"
        >
          <div className="overflow-hidden rounded-3xl border border-stone-200/90 bg-white shadow-sm dark:border-zinc-800 dark:bg-[#111513]">
            <div className="grid items-stretch lg:grid-cols-12">
              {/* Main Emotional Statement */}
              <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-7 lg:p-12">
                <div className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#166534] dark:bg-emerald-950/60 dark:text-emerald-400">
                  <HeartHandshake size={14} aria-hidden="true" />
                  <span>Why Redistribution Matters</span>
                </div>
                <blockquote
                  id="food-insecurity-heading"
                  className="mt-5 font-[Manrope] text-2xl font-bold leading-snug tracking-tight text-zinc-900 sm:text-3xl lg:text-[2rem] lg:leading-[1.25] dark:text-zinc-50"
                >
                  “The challenge is not a lack of food — it is making food consistently available to everyone who needs it.”
                </blockquote>
                <div className="mt-6 h-1 w-16 rounded-full bg-gradient-to-r from-[#166534] to-[#D97706]" />
              </div>

              {/* Supporting Statistic Callout */}
              <div className="relative flex flex-col justify-center overflow-hidden bg-gradient-to-br from-[#113627] via-[#174834] to-[#122D22] p-7 text-white transition-transform duration-300 sm:p-10 lg:col-span-5 lg:p-12">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-amber-400/10 blur-2xl"
                />
                <span className="inline-flex w-fit items-center rounded-full border border-amber-300/30 bg-amber-400/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-amber-300">
                  2025 Global Reality
                </span>
                <p className="mt-5 font-[Manrope] text-5xl font-extrabold tracking-tight text-amber-300 sm:text-6xl">
                  2.1 billion
                </p>
                <p className="mt-3 text-base font-medium leading-relaxed text-emerald-50/95 sm:text-lg">
                  <span className="font-semibold text-white">2.1 billion</span> people faced food insecurity in <span className="font-semibold text-amber-200">2025</span>.
                </p>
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
                <Link to="/register?role=ngo" className="w-full sm:w-auto">
                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    className="border border-emerald-300/40 bg-[#14532D] text-white hover:bg-[#166534] sm:w-auto"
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
