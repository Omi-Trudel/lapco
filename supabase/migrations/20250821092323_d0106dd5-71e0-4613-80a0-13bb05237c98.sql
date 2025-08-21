-- Insert seed data for live auction demo
DO $$
DECLARE
    auction_uuid UUID;
    bidder_a_uuid UUID;
    bidder_b_uuid UUID;
    bidder_c_uuid UUID;
BEGIN
    -- Generate UUIDs for consistent referencing
    auction_uuid := gen_random_uuid();
    bidder_a_uuid := gen_random_uuid();
    bidder_b_uuid := gen_random_uuid();
    bidder_c_uuid := gen_random_uuid();

    -- Insert auction
    INSERT INTO public.auctions (id, project_name, start_time, scheduled_end_time, current_end_time, status) VALUES
    (auction_uuid, 'M&A-Begleitung DACH', '2025-08-21T10:00:00Z', '2025-08-21T10:30:00Z', '2025-08-21T10:30:00Z', 'running');

    -- Insert bidders
    INSERT INTO public.bidders (id, auction_id, name, color, initial_price) VALUES
    (bidder_a_uuid, auction_uuid, 'Kanzlei A', '#2563eb', 900000),
    (bidder_b_uuid, auction_uuid, 'Kanzlei B', '#d6336c', 880000),
    (bidder_c_uuid, auction_uuid, 'Kanzlei C', '#16a34a', 870000);

    -- Insert initial bids
    INSERT INTO public.bids (bidder_id, auction_id, price_eur, created_at) VALUES
    (bidder_a_uuid, auction_uuid, 900000, '2025-08-21T10:00:00Z'),
    (bidder_b_uuid, auction_uuid, 880000, '2025-08-21T10:00:10Z'),
    (bidder_c_uuid, auction_uuid, 870000, '2025-08-21T10:00:20Z'),
    (bidder_a_uuid, auction_uuid, 750000, '2025-08-21T10:07:00Z'),
    (bidder_b_uuid, auction_uuid, 740000, '2025-08-21T10:12:40Z'),
    (bidder_c_uuid, auction_uuid, 730000, '2025-08-21T10:20:10Z');
END $$;