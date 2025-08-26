-- Create connection between anbieter and auctions tables
-- Add anbieter_id to bidders table to link bidders to anbieter records
ALTER TABLE bidders ADD COLUMN anbieter_id uuid REFERENCES anbieter(id);

-- Create index for better performance
CREATE INDEX idx_bidders_anbieter_id ON bidders(anbieter_id);

-- Create function to get anbieter for auction
CREATE OR REPLACE FUNCTION get_anbieter_for_auction(_auction_id uuid)
RETURNS TABLE(
  id uuid,
  name varchar,
  logo_url text,
  description text,
  size_desc varchar,
  specialties jsonb,
  afa_rate numeric,
  experience_count integer
)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT DISTINCT a.id, a.name, a.logo_url, a.description, a.size_desc, a.specialties, a.afa_rate, a.experience_count
  FROM anbieter a
  JOIN bidders b ON b.anbieter_id = a.id
  WHERE b.auction_id = _auction_id;
$$;