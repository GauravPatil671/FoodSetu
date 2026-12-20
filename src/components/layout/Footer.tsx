import React, { useState } from 'react';
import { Globe, Mail, MapPin, MessageSquare, Phone, Send, Share2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Logo } from '../ui/Logo';
import { ModalDialog } from '../ui/ModalDialog';
import { Button } from '../ui/Button';
import { useApp } from '../../context/AppContext';

const CURRENT_YEAR = new Date().getFullYear();

export const Footer: React.FC = () => {
  const [activeModal, setActiveModal] = useState<'contact' | 'privacy' | null>(null);
  const [contactSent, setContactSent] = useState(false);
  const { addToast } = useApp();

  const handleSocialClick = (network: string) => {
    addToast({
      type: 'info',
      title: `FoodSetu on ${network}`,
      message: `Official ${network} community channel placeholder for hackathon demo.`,
    });
  };

  const handleContactSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setContactSent(true);
    addToast({
      type: 'success',
      title: 'Message received',
      message: 'Our coordination desk will respond shortly (demo preview).',
    });
  };

  return (
    <footer className="border-t border-[#202820]/10 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Logo to="/" />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#202820]/70">
              FoodSetu connects restaurants, hotels, catering services, hostels and
              canteens with nearby NGOs and volunteers who can collect surplus food fast.
            </p>
            <div className="mt-5 flex items-center gap-2.5">
              {[
                { name: 'LinkedIn', icon: <Share2 size={17} /> },
                { name: 'Twitter', icon: <Send size={17} /> },
                { name: 'Instagram', icon: <MessageSquare size={17} /> },
                { name: 'Community Web', icon: <Globe size={17} /> },
              ].map((social) => (
                <button
                  key={social.name}
                  type="button"
                  onClick={() => handleSocialClick(social.name)}
                  aria-label={`FoodSetu ${social.name}`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#202820]/10 bg-[#F8FAF7] text-[#202820]/75 transition-colors hover:border-[#176B45]/30 hover:bg-[#176B45] hover:text-white cursor-pointer"
                >
                  {social.icon}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-[Manrope] text-sm font-bold uppercase tracking-wider text-[#202820]">
              Platform
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#202820]/70">
              <li>
                <a href="#about-us" className="hover:text-[#176B45]">
                  About FoodSetu
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-[#176B45]">
                  How It Works
                </a>
              </li>
              <li>
                <Link to="/register?role=donor" className="hover:text-[#176B45]">
                  Donate Surplus Food
                </Link>
              </li>
              <li>
                <Link to="/register?role=ngo" className="hover:text-[#176B45]">
                  Partner as an NGO
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-[Manrope] text-sm font-bold uppercase tracking-wider text-[#202820]">
              Support & Legal
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#202820]/70">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setContactSent(false);
                    setActiveModal('contact');
                  }}
                  className="hover:text-[#176B45] cursor-pointer"
                >
                  Contact Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveModal('privacy')}
                  className="hover:text-[#176B45] cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li className="flex items-center gap-2 pt-1 text-xs text-[#202820]/60">
                <Mail size={14} aria-hidden="true" />
                <span>hello@foodsetu.demo</span>
              </li>
              <li className="flex items-center gap-2 text-xs text-[#202820]/60">
                <MapPin size={14} aria-hidden="true" />
                <span>Bengaluru, India (Demo Hub)</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#202820]/8 pt-6 text-xs text-[#202820]/60 sm:flex-row sm:items-center">
          <p>© {CURRENT_YEAR} FoodSetu. Built for sustainable surplus food redistribution.</p>
          <p className="rounded-full bg-[#F8FAF7] px-3 py-1 font-medium text-[#176B45] ring-1 ring-[#176B45]/15">
            Demo Preview • Sample organizations & illustrative figures
          </p>
        </div>
      </div>

      <ModalDialog
        open={activeModal === 'contact'}
        onClose={() => setActiveModal(null)}
        title="Contact FoodSetu"
      >
        {contactSent ? (
          <div className="space-y-4 py-2">
            <p className="text-sm leading-relaxed text-[#202820]/80">
              Thank you for reaching out! Your message has been logged in this frontend preview.
            </p>
            <Button variant="primary" onClick={() => setActiveModal(null)}>
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={handleContactSubmit} className="space-y-4">
            <p className="text-sm text-[#202820]/70">
              Have questions about onboarding your restaurant, hotel, or NGO? Send us a quick note.
            </p>
            <div className="flex items-center gap-4 rounded-xl bg-[#F8FAF7] p-3 text-xs text-[#202820]/75">
              <span className="inline-flex items-center gap-1.5">
                <Phone size={14} className="text-[#176B45]" /> +91 80 4120 8890 (Demo)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail size={14} className="text-[#176B45]" /> hello@foodsetu.demo
              </span>
            </div>
            <div>
              <label htmlFor="contact-name" className="block text-sm font-medium text-[#202820]">
                Your Name
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                required
                placeholder="e.g. Ananya Sharma"
                className="field-control mt-1.5 min-h-[44px] w-full rounded-xl border border-[#202820]/20 bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="block text-sm font-medium text-[#202820]">
                Email Address
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                required
                placeholder="you@organization.org"
                className="field-control mt-1.5 min-h-[44px] w-full rounded-xl border border-[#202820]/20 bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="contact-message" className="block text-sm font-medium text-[#202820]">
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={3}
                required
                placeholder="Tell us how you'd like to collaborate..."
                className="field-control mt-1.5 w-full rounded-xl border border-[#202820]/20 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <Button variant="outline" onClick={() => setActiveModal(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Send Message
              </Button>
            </div>
          </form>
        )}
      </ModalDialog>

      <ModalDialog
        open={activeModal === 'privacy'}
        onClose={() => setActiveModal(null)}
        title="FoodSetu Privacy Policy (Demo Overview)"
      >
        <div className="space-y-4 text-sm leading-relaxed text-[#202820]/80">
          <p>
            <strong>1. Purpose of Data:</strong> FoodSetu collects donor and NGO organization
            details (contact name, pickup address, and food safety timestamps) solely to
            coordinate rapid surplus food collection.
          </p>
          <p>
            <strong>2. Local Demo Storage:</strong> In this frontend prototype, session state
            and sample listings are stored locally in your browser via{' '}
            <code className="rounded bg-[#F8FAF7] px-1.5 py-0.5 text-xs">localStorage</code>{' '}
            and are never transmitted to an external server.
          </p>
          <p>
            <strong>3. Contact Visibility:</strong> Pickup location and donor contact phone
            numbers are shared with verified recipient organizations to enable timely food
            handovers before collection deadlines.
          </p>
          <div className="pt-2">
            <Button variant="primary" onClick={() => setActiveModal(null)}>
              Close
            </Button>
          </div>
        </div>
      </ModalDialog>
    </footer>
  );
};
