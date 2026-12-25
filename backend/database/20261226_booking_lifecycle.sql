-- STAY HUB booking lifecycle migration
-- Safe to run on existing MySQL/TiDB data.

ALTER TABLE bookings
    MODIFY COLUMN status ENUM(
        'pending',
        'confirmed',
        'rejected',
        'cancelled',
        'completed'
    ) NOT NULL DEFAULT 'pending';

ALTER TABLE bookings
    ADD COLUMN IF NOT EXISTS booking_reference VARCHAR(32) NULL AFTER id;

UPDATE bookings
SET booking_reference = CONCAT('SH-', LPAD(CAST(id AS CHAR), 10, '0'))
WHERE booking_reference IS NULL;

ALTER TABLE bookings
    MODIFY COLUMN booking_reference VARCHAR(32) NOT NULL;

ALTER TABLE bookings
    ADD UNIQUE INDEX IF NOT EXISTS uq_booking_reference (booking_reference);

ALTER TABLE bookings
    ADD INDEX IF NOT EXISTS idx_booking_status (status);
