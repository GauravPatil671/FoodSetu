import React from 'react';
import { MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { BrowseDonationsSection } from '../../components/ngo/BrowseDonationsSection';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';

export const BrowseDonationsPage: React.FC = () => {
  const { donations } = useApp();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Browse Surplus Donations"
        subtitle="Explore available food listings from partner restaurants, hotels, bakeries, and canteens."
        actions={
          <Link to="/ngo/map">
            <Button variant="outline" size="sm" leftIcon={<MapPin size={15} />}>
              View on Map
            </Button>
          </Link>
        }
      />

      <BrowseDonationsSection
        donations={donations}
        includeAllStatusesToggle
      />
    </div>
  );
};
