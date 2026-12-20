import React from 'react';
import { ArrowLeft, Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAF7] px-4 text-center text-[#202820]">
      <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-[#176B45]/10 text-[#176B45]">
        <Sprout size={32} />
      </div>
      <h1 className="mt-5 font-[Manrope] text-3xl font-extrabold tracking-tight">
        Page Not Found
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#202820]/70">
        The FoodSetu page you are looking for doesn&apos;t exist or has moved.
      </p>
      <div className="mt-6">
        <Link to="/">
          <Button variant="primary" leftIcon={<ArrowLeft size={17} />}>
            Return Home
          </Button>
        </Link>
      </div>
    </div>
  );
};
