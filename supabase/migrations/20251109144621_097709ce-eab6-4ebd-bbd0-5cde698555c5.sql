-- Temporarily disable the trigger that causes conflicts during TBV recalculation
ALTER TABLE anbieter_rfp_boards DISABLE TRIGGER ALL;

-- Recalculate TBV for all existing anbieter_rfp_boards
UPDATE anbieter_rfp_boards
SET total_festpreis_amount = calculate_festpreis_total(rfp_id, anbieter_id, board_data),
    updated_at = now();

-- Re-enable all triggers
ALTER TABLE anbieter_rfp_boards ENABLE TRIGGER ALL;