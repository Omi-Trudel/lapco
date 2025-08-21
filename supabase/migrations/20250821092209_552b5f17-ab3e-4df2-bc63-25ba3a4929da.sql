-- Create auctions table
CREATE TABLE public.auctions (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    project_name TEXT NOT NULL,
    start_time TIMESTAMPTZ NOT NULL,
    scheduled_end_time TIMESTAMPTZ NOT NULL,
    current_end_time TIMESTAMPTZ NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('scheduled', 'running', 'paused', 'ended')),
    anti_sniping_window_min INTEGER DEFAULT 5,
    anti_sniping_extension_min INTEGER DEFAULT 5,
    max_extensions INTEGER DEFAULT 10,
    currency TEXT DEFAULT 'EUR',
    reserve_price NUMERIC,
    created_by UUID,
    extension_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create bidders table
CREATE TABLE public.bidders (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    auction_id UUID NOT NULL,
    name TEXT NOT NULL,
    logo_url TEXT,
    color CHAR(7) NOT NULL,
    initial_price NUMERIC NOT NULL CHECK (initial_price > 0),
    contact JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    FOREIGN KEY (auction_id) REFERENCES public.auctions(id) ON DELETE CASCADE
);

-- Create bids table
CREATE TABLE public.bids (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    auction_id UUID NOT NULL,
    bidder_id UUID NOT NULL,
    price_eur NUMERIC NOT NULL CHECK (price_eur > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    user_id UUID,
    ip TEXT,
    note TEXT,
    FOREIGN KEY (auction_id) REFERENCES public.auctions(id) ON DELETE CASCADE,
    FOREIGN KEY (bidder_id) REFERENCES public.bidders(id) ON DELETE CASCADE
);

-- Create audit_events table
CREATE TABLE public.audit_events (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID,
    action TEXT NOT NULL,
    payload JSONB,
    ts TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.auctions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bidders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bids ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_events ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for auctions
CREATE POLICY "Allow public read access to auctions" 
ON public.auctions 
FOR SELECT 
USING (true);

CREATE POLICY "Allow authenticated users to update auctions" 
ON public.auctions 
FOR UPDATE 
USING (auth.uid() IS NOT NULL);

-- Create RLS policies for bidders
CREATE POLICY "Allow public read access to bidders" 
ON public.bidders 
FOR SELECT 
USING (true);

-- Create RLS policies for bids
CREATE POLICY "Allow public read access to bids" 
ON public.bids 
FOR SELECT 
USING (true);

CREATE POLICY "Allow authenticated users to insert bids" 
ON public.bids 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

-- Create RLS policies for audit_events
CREATE POLICY "Allow authenticated users to view audit events" 
ON public.audit_events 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Allow authenticated users to insert audit events" 
ON public.audit_events 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

-- Create indexes for performance
CREATE INDEX idx_auctions_status ON public.auctions(status);
CREATE INDEX idx_bidders_auction_id ON public.bidders(auction_id);
CREATE INDEX idx_bids_auction_id ON public.bids(auction_id);
CREATE INDEX idx_bids_bidder_id ON public.bids(bidder_id);
CREATE INDEX idx_bids_created_at ON public.bids(created_at);
CREATE INDEX idx_audit_events_user_id ON public.audit_events(user_id);
CREATE INDEX idx_audit_events_ts ON public.audit_events(ts);

-- Create triggers for updated_at
CREATE TRIGGER update_auctions_updated_at
    BEFORE UPDATE ON public.auctions
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for bids table
ALTER TABLE public.bids REPLICA IDENTITY FULL;

-- Insert seed data
INSERT INTO public.auctions (id, project_name, start_time, scheduled_end_time, current_end_time, status) VALUES
('auc-20250821-001', 'M&A-Begleitung DACH', '2025-08-21T10:00:00Z', '2025-08-21T10:30:00Z', '2025-08-21T10:30:00Z', 'running');

INSERT INTO public.bidders (id, auction_id, name, color, initial_price) VALUES
('bA', 'auc-20250821-001', 'Kanzlei A', '#2563eb', 900000),
('bB', 'auc-20250821-001', 'Kanzlei B', '#d6336c', 880000),
('bC', 'auc-20250821-001', 'Kanzlei C', '#16a34a', 870000);

INSERT INTO public.bids (bidder_id, auction_id, price_eur, created_at) VALUES
('bA', 'auc-20250821-001', 900000, '2025-08-21T10:00:00Z'),
('bB', 'auc-20250821-001', 880000, '2025-08-21T10:00:10Z'),
('bC', 'auc-20250821-001', 870000, '2025-08-21T10:00:20Z'),
('bA', 'auc-20250821-001', 750000, '2025-08-21T10:07:00Z'),
('bB', 'auc-20250821-001', 740000, '2025-08-21T10:12:40Z'),
('bC', 'auc-20250821-001', 730000, '2025-08-21T10:20:10Z');