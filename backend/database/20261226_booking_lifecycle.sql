-- STAY HUB booking lifecycle migration
-- Safe to run on existing MySQL/TiDB data.

ALTER TABLE bookings
    MODIFY COLUMN status ENUM(
        'pending',
        'confirmed',
        'rejected',
        'cancelled',
        'completed',
        'expired'
    ) NOT NULL DEFAULT 'pending';

-- Expire pending requests once check-in has started.
UPDATE bookings
SET status = 'expired'
WHERE status = 'pending'
  AND check_in <= CURRENT_DATE();

-- Complete confirmed stays only after checkout has passed.
UPDATE bookings
SET status = 'completed'
WHERE status = 'confirmed'
  AND check_out < CURRENT_DATE();

ALTER TABLE bookings
    ADD COLUMN IF NOT EXISTS booking_reference VARCHAR(32) NULL AFTER id;

UPDATE bookings
SET booking_reference = CONCAT('SH-', LPAD(CAST(id AS CHAR), 10, '0'))
WHERE booking_reference IS NULL;

ALTER TABLE bookings
    MODIFY COLUMN booking_reference VARCHAR(32) NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_booking_reference
    ON bookings (booking_reference);

CREATE INDEX IF NOT EXISTS idx_booking_status
    ON bookings (status);
