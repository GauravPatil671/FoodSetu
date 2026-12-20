import React, { useEffect } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  HeartHandshake,
  Info,
  Leaf,
  PackagePlus,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
  Utensils,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { Button } from '../components/ui/Button';
import { ILLUSTRATIVE_LANDING_STATS } from '../data/mockData';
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

  const statIcons = [
    <Utensils key="utensils" size={22} />,
    <Building2 key="building" size={22} />,
    <Users key="users" size={22} />,
    <CheckCircle2 key="check" size={22} />,
  ];

  return (
    <div className="min-h-screen bg-[#F8FAF7] text-[#202820]">
      <Navbar />

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-[#202820]/6 bg-gradient-to-b from-white via-[#F8FAF7] to-[#F8FAF7]">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-12 lg:px-8">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#176B45]/10 px-3.5 py-1.5 text-xs font-semibold text-[#176B45]">
                <Leaf size={14} aria-hidden="true" />
                <span>Surplus Food Redistribution Network</span>
              </div>

              <h1 className="mt-5 font-[Manrope] text-4xl font-extrabold leading-[1.12] tracking-tight text-[#202820] sm:text-5xl lg:text-[3.25rem]">
                Good Food Deserves a{' '}
                <span className="text-[#176B45]">Second Chance.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#202820]/75 sm:text-lg">
                FoodSetu connects restaurants, hotels, catering services, hostels and
                canteens with nearby NGOs and volunteers who can collect surplus food
                fast — turning excess edible meals into community nourishment.
              </p>

              <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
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
                  className="border-[#176B45]/25 text-[#176B45] hover:bg-[#176B45]/6"
                >
                  Find Food Donations
                </Button>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#202820]/65">
                <span className="font-medium">Explore instant demo dashboards:</span>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('donor')}
                  className="inline-flex items-center gap-1 font-semibold text-[#176B45] underline-offset-4 hover:underline cursor-pointer"
                >
                  Try Donor Portal <ArrowRight size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('ngo')}
                  className="inline-flex items-center gap-1 font-semibold text-[#176B45] underline-offset-4 hover:underline cursor-pointer"
                >
                  Try NGO Portal <ArrowRight size={13} />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl bg-white p-3 shadow-xl shadow-[#176B45]/8 ring-1 ring-[#202820]/8">
                <img
                  src="/images/hero-foodsetu.jpg"
                  alt="Restaurant kitchen staff handing over neatly packed surplus meal containers to an NGO volunteer"
                  className="aspect-[4/3] w-full rounded-2xl object-cover"
                />
                <div className="mt-3 grid grid-cols-2 gap-3 rounded-2xl bg-[#F8FAF7] p-3.5 sm:grid-cols-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#176B45]/10 text-[#176B45]">
                      <Sparkles size={16} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#202820]">Fast Listing</p>
                      <p className="text-[11px] text-[#202820]/60">Under 2 mins</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F4A340]/15 text-[#b76c14]">
                      <Truck size={16} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#202820]">Local Pickup</p>
                      <p className="text-[11px] text-[#202820]/60">Verified NGOs</p>
                    </div>
                  </div>
                  <div className="col-span-2 flex items-center gap-2.5 sm:col-span-1">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#4CAF78]/15 text-[#176B45]">
                      <ShieldCheck size={16} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#202820]">Deadline Safe</p>
                      <p className="text-[11px] text-[#202820]/60">Time-tracked</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Impact Statistics Section (Explicitly marked illustrative/demo) */}
        <section aria-labelledby="impact-heading" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4A340]/15 px-3 py-1 text-xs font-semibold text-[#9a570c]">
                <Info size={13} aria-hidden="true" />
                Illustrative / Demo Figures
              </span>
              <h2
                id="impact-heading"
                className="mt-2.5 font-[Manrope] text-2xl font-extrabold tracking-tight text-[#202820] sm:text-3xl"
              >
                Built for Measurable Community Impact
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-[#202820]/65">
              Note: The metrics below are sample illustrative targets demonstrating how
              FoodSetu tracks redistribution volume in production.
            </p>
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ILLUSTRATIVE_LANDING_STATS.map((stat, idx) => (
              <div
                key={stat.id}
                className="rounded-2xl bg-white p-6 shadow-xs ring-1 ring-[#202820]/8 transition-all duration-150 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#176B45]/10 text-[#176B45]">
                    {statIcons[idx]}
                  </span>
                  <span className="rounded-full bg-[#F8FAF7] px-2.5 py-0.5 text-[11px] font-medium text-[#202820]/55">
                    Sample Metric
                  </span>
                </div>
                <p className="mt-4 font-[Manrope] text-3xl font-extrabold tracking-tight text-[#202820]">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#202820]">{stat.label}</p>
                <p className="mt-0.5 text-xs text-[#202820]/60">{stat.detail}</p>
              </div>
            ))}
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
