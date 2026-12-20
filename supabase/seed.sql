-- Optional seed data for FoodSetu partner NGOs map directory
insert into public.partner_ngos (name, organization_type, distance_km, address, phone, capacity_meals, active_volunteers, focus_area)
values
  ('Asha Kiran Foundation', 'Registered Charitable Trust', 0.8, 'Koramangala 4th Block, Bengaluru', '+91 99012 74520', 150, 6, 'Community Kitchen & Shelter'),
  ('Seva Annakshetra Trust', 'Food Relief NGO', 1.4, 'Domlur 2nd Stage, Bengaluru', '+91 98451 66210', 220, 9, 'Daily Mid-Day & Evening Meals'),
  ('Robin Hood Army Hub', 'Volunteer Food Rescue', 2.1, 'HSR Layout Sector 2, Bengaluru', '+91 97400 81234', 180, 12, 'Zero-Waste Surplus Redistribution'),
  ('Sneha Sadan Care Home', 'Elder & Child Care', 3.2, 'Halasuru Lake Road, Bengaluru', '+91 98802 44190', 90, 4, 'Senior Citizen & Orphanage Meals')
on conflict do nothing;
