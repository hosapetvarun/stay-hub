import test from "node:test";
import assert from "node:assert/strict";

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

        assert.equal(response.status, 401);

        const result = await response.json();

        assert.equal(result.success, false);
    }
);