import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/* ============================================
   STAY HUB
   BOOKING SECURITY TESTS
============================================ */

const BASE_URL =
    "http://127.0.0.1:5000";

/* ============================================
   TEST 1: BACKEND HEALTH
============================================ */

test("Backend health endpoint works", async () => {
    const response = await fetch(
        `${BASE_URL}/api/health`
    );

    assert.equal(response.status, 200);

    const result = await response.json();

    assert.equal(result.status, "success");
});

test("Public property listing is accessible without authentication", async () => {
    const response = await fetch(`${BASE_URL}/api/properties`);

    assert.equal(response.status, 200);

    const result = await response.json();
    assert.equal(result.success, true);
    assert.equal(Array.isArray(result.data), true);
});

test("Public property details are accessible without authentication", async () => {
    const listing = await fetch(`${BASE_URL}/api/properties`);
    const result = await listing.json();

    if (!listing.ok || result.data.length === 0) {
        return;
    }

    const response = await fetch(
        `${BASE_URL}/api/properties/${encodeURIComponent(result.data[0].id)}`
    );

    assert.equal(response.status, 200);

    const detail = await response.json();
    assert.equal(detail.success, true);
    assert.equal(Boolean(detail.data), true);
});

/* ============================================
   TEST 2: AUTHENTICATION REQUIRED
============================================ */

test(
    "Booking history requires authentication",
    async () => {
        const response = await fetch(
            `${BASE_URL}/api/bookings/my`
        );

        assert.equal(response.status, 401);

        const result = await response.json();

        assert.equal(result.success, false);
    }
);

test("Guest and host booking models serialize DATE columns consistently", () => {
    const testDir = path.dirname(fileURLToPath(import.meta.url));
    const backendRoot = path.resolve(testDir, "..");
    const bookingModel = fs.readFileSync(
        path.join(backendRoot, "src/models/bookingModel.js"),
        "utf8"
    );
    const hostModel = fs.readFileSync(
        path.join(backendRoot, "src/models/hostModel.js"),
        "utf8"
    );

    const guestDateFormats =
        bookingModel.match(/DATE_FORMAT\s*\(\s*b\.check_(?:in|out)/g) || [];
    const hostDateFormats =
        hostModel.match(/DATE_FORMAT\s*\(\s*b\.check_(?:in|out)/g) || [];

    assert.equal(guestDateFormats.length, 4);
    assert.equal(hostDateFormats.length >= 4, true);
});

/* ============================================
   TEST 3: BOOKING CREATION PROTECTED
============================================ */

test(
    "Unauthenticated booking creation is rejected",
    async () => {
        const response = await fetch(
            `${BASE_URL}/api/bookings`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    Origin: "http://localhost:5173"
                },

                body: JSON.stringify({
                    propertyId: 1,
                    checkIn: "2027-06-10",
                    checkOut: "2027-06-12",
                    guests: 2
                })
            }
        );

        test("Host dashboard booking routes require authentication", async () => {
            const response = await fetch(`${BASE_URL}/api/host/bookings`);

            assert.equal(response.status, 401);

            const result = await response.json();
            assert.equal(result.success, false);
        });

        test("Unauthenticated cancellation is rejected before CSRF validation", async () => {
            const response = await fetch(
                `${BASE_URL}/api/bookings/1/cancel`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Origin: "http://localhost:5173",
                        "X-CSRF-Token": "invalid"
                    },
                    body: JSON.stringify({})
                }
            );

            assert.equal(response.status, 401);

            const result = await response.json();
            assert.equal(result.success, false);
        });

        test("Booking lifecycle migration includes expired and completed states", () => {
            const testDir = path.dirname(fileURLToPath(import.meta.url));
            const backendRoot = path.resolve(testDir, "..");
            const migration = fs.readFileSync(
                path.join(backendRoot, "database/20261226_booking_lifecycle.sql"),
                "utf8"
            );
            const bookingModel = fs.readFileSync(
                path.join(backendRoot, "src/models/bookingModel.js"),
                "utf8"
            );

            assert.match(migration, /'expired'/);
            assert.match(migration, /check_in <= CURRENT_DATE/);
            assert.match(migration, /check_out < CURRENT_DATE/);
            assert.match(bookingModel, /check_in > CURRENT_DATE/);
            assert.match(bookingModel, /status IN \('pending', 'confirmed'\)/);
        });

        test(
            "Wishlist requires authentication",
            async () => {
                const response = await fetch(
                    `${BASE_URL}/api/wishlists`
                );

                assert.equal(response.status, 401);

                const result = await response.json();
                assert.equal(result.success, false);
            }
        );

        test(
            "Unauthenticated booking cancellation is rejected",
            async () => {
                const response = await fetch(
                    `${BASE_URL}/api/bookings/1/cancel`,
                    {
                        method: "PATCH",
                        headers: {
                            "Content-Type": "application/json",
                            Origin: "http://localhost:5173"
                        },
                        body: JSON.stringify({})
                    }
                );

                assert.equal(response.status, 401);

                const result = await response.json();
                assert.equal(result.success, false);
            }
        );

        assert.equal(response.status, 401);

        const result = await response.json();

        assert.equal(result.success, false);
    }
);