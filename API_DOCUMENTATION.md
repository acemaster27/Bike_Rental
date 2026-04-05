# Snap Rides — API Documentation

> Complete request/response reference for all backend API endpoints.  
> Base URL: `http://localhost:5000/api`

---

## Table of Contents

1. [Authentication](#authentication)
2. [Customer / Public](#customer--public)
3. [Employee Panel](#employee-panel)
4. [Owner Panel](#owner-panel)
5. [Webhooks](#webhooks)

---

## Authentication

### POST `/auth/send-otp`

Send OTP to a customer's phone number.

**Request:**
```json
{
  "name": "Rahul Kumar",
  "phone": "9876543210"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "OTP sent successfully.",
  "expiresIn": 300
}
```

---

### POST `/auth/verify-otp`

Verify the OTP and create a customer session.

**Request:**
```json
{
  "phone": "9876543210",
  "otp": "123456"
}
```

**Response (200):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "customer": {
    "id": "cust_uuid_123",
    "name": "Rahul Kumar",
    "phone": "9876543210"
  }
}
```

**Cookie Set:** `customerToken` (httpOnly, 30 days)

---

### POST `/auth/staff/login`

Staff login with email and password.

**Request:**
```json
{
  "email": "admin@snaprides.com",
  "password": "SecurePass123"
}
```

**Response (200):**
```json
{
  "success": true,
  "staff": {
    "id": "staff_uuid_456",
    "name": "Admin User",
    "email": "admin@snaprides.com",
    "role": "OWNER"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Cookie Set:** `token` (httpOnly, 7 days)

**Error (401):**
```json
{
  "success": false,
  "message": "Invalid email or password."
}
```

---

### POST `/auth/staff/forgot-password`

Send a password reset email to a staff member.

**Request:**
```json
{
  "email": "employee@snaprides.com"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Password reset email sent."
}
```

---

### POST `/auth/staff/reset-password`

Reset staff password using a reset token.

**Request:**
```json
{
  "token": "reset_token_abc123",
  "password": "NewSecurePass456"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Password reset successfully."
}
```

---

### GET `/auth/me`

Get the currently authenticated user (staff or customer).

**Response — Staff (200):**
```json
{
  "success": true,
  "type": "staff",
  "user": {
    "id": "staff_uuid_456",
    "name": "Admin User",
    "email": "admin@snaprides.com",
    "role": "OWNER"
  }
}
```

**Response — Customer (200):**
```json
{
  "success": true,
  "type": "customer",
  "user": {
    "id": "cust_uuid_123",
    "name": "Rahul Kumar",
    "phone": "9876543210"
  }
}
```

**Error (401):**
```json
{
  "success": false,
  "message": "Not authenticated."
}
```

---

### POST `/auth/logout`

Clear authentication cookies.

**Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully."
}
```

---

## Customer / Public

### GET `/bikes/available`

List bikes available for a given time range. **No auth required.**

**Query Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `startTime` | ISO 8601 | Yes | Rental start time |
| `endTime` | ISO 8601 | No | Rental end time (alternative to durationType) |
| `durationType` | Enum | No | One of: `EIGHT_HOURS`, `DAY`, `WEEK`, `MONTH` |

**Example:** `GET /api/bikes/available?startTime=2026-04-06T09:00:00Z&durationType=DAY`

**Response (200):**
```json
{
  "success": true,
  "bikes": [
    {
      "id": "bike_uuid_001",
      "name": "Honda Activa 6G",
      "model": "110cc Scooter",
      "registrationNumber": "JH 01 AB 1234",
      "imageUrl": "https://example.com/activa.jpg",
      "status": "AVAILABLE",
      "price8hrs": 299,
      "priceDay": 499,
      "priceWeek": 2499,
      "priceMonth": 7999,
      "cautionDeposit": 1000
    },
    {
      "id": "bike_uuid_002",
      "name": "Royal Enfield Classic 350",
      "model": "350cc Cruiser",
      "registrationNumber": "JH 01 CD 5678",
      "imageUrl": null,
      "status": "AVAILABLE",
      "price8hrs": 599,
      "priceDay": 999,
      "priceWeek": 4999,
      "priceMonth": 14999,
      "cautionDeposit": 2000
    }
  ],
  "count": 2
}
```

---

### POST `/bookings`

Create a new online booking. **Requires customer auth.**

**Request:**
```json
{
  "bikeId": "bike_uuid_001",
  "durationType": "DAY",
  "startTime": "2026-04-06T09:00:00Z",
  "helmetsRequested": 1
}
```

**Response (201):**
```json
{
  "success": true,
  "booking": {
    "id": "booking_uuid_789",
    "bookingCode": "SR-A1B2C3",
    "customerId": "cust_uuid_123",
    "bikeId": "bike_uuid_001",
    "durationType": "DAY",
    "startTime": "2026-04-06T09:00:00.000Z",
    "expectedEndTime": "2026-04-07T09:00:00.000Z",
    "status": "PENDING_PAYMENT",
    "source": "ONLINE",
    "helmetsRequested": 1
  },
  "checkoutUrl": "https://checkout.stripe.com/c/pay/cs_test_..."
}
```

---

### GET `/bookings/mine`

Get all bookings for the authenticated customer. **Requires customer auth.**

**Response (200):**
```json
{
  "success": true,
  "bookings": [
    {
      "id": "booking_uuid_789",
      "bookingCode": "SR-A1B2C3",
      "bikeId": "bike_uuid_001",
      "bike": {
        "name": "Honda Activa 6G",
        "model": "110cc Scooter",
        "registrationNumber": "JH 01 AB 1234"
      },
      "durationType": "DAY",
      "startTime": "2026-04-06T09:00:00.000Z",
      "expectedEndTime": "2026-04-07T09:00:00.000Z",
      "status": "CONFIRMED",
      "helmetsRequested": 1,
      "createdAt": "2026-04-05T14:30:00.000Z"
    }
  ]
}
```

---

### GET `/bookings/:id`

Get a single booking by ID. **Requires customer auth.**

**Response (200):**
```json
{
  "success": true,
  "booking": {
    "id": "booking_uuid_789",
    "bookingCode": "SR-A1B2C3",
    "customerId": "cust_uuid_123",
    "customer": { "name": "Rahul Kumar", "phone": "9876543210" },
    "bikeId": "bike_uuid_001",
    "bike": {
      "name": "Honda Activa 6G",
      "model": "110cc Scooter",
      "registrationNumber": "JH 01 AB 1234"
    },
    "durationType": "DAY",
    "startTime": "2026-04-06T09:00:00.000Z",
    "expectedEndTime": "2026-04-07T09:00:00.000Z",
    "actualEndTime": null,
    "status": "CONFIRMED",
    "source": "ONLINE",
    "helmetsRequested": 1,
    "bill": {
      "id": "bill_uuid_111",
      "rentalAmount": 499,
      "helmetCharges": 50,
      "cautionDeposit": 1000,
      "subtotal": 1549,
      "lateFee": 0,
      "damageDeduction": 0,
      "refundAmount": 0
    }
  }
}
```

---

## Employee Panel

### GET `/employee/bookings`

List all bookings with optional filters. **Requires EMPLOYEE or OWNER role.**

**Query Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `status` | Enum | No | Filter by status |
| `date` | ISO Date | No | Filter by date (YYYY-MM-DD) |
| `page` | Number | No | Page number (default: 1) |
| `limit` | Number | No | Items per page (default: 20) |

**Example:** `GET /api/employee/bookings?status=CONFIRMED&date=2026-04-06&page=1&limit=20`

**Response (200):**
```json
{
  "success": true,
  "bookings": [
    {
      "id": "booking_uuid_789",
      "bookingCode": "SR-A1B2C3",
      "customer": { "name": "Rahul Kumar", "phone": "9876543210" },
      "bike": { "name": "Honda Activa 6G" },
      "status": "CONFIRMED",
      "startTime": "2026-04-06T09:00:00.000Z",
      "expectedEndTime": "2026-04-07T09:00:00.000Z"
    }
  ],
  "total": 42,
  "page": 1,
  "limit": 20
}
```

---

### GET `/employee/bookings/:id`

Get a single booking detail. **Requires EMPLOYEE or OWNER role.**

**Response (200):**
```json
{
  "success": true,
  "booking": {
    "id": "booking_uuid_789",
    "bookingCode": "SR-A1B2C3",
    "customer": { "id": "cust_uuid_123", "name": "Rahul Kumar", "phone": "9876543210" },
    "bike": { "id": "bike_uuid_001", "name": "Honda Activa 6G", "model": "110cc Scooter", "registrationNumber": "JH 01 AB 1234" },
    "durationType": "DAY",
    "startTime": "2026-04-06T09:00:00.000Z",
    "expectedEndTime": "2026-04-07T09:00:00.000Z",
    "actualEndTime": null,
    "status": "CONFIRMED",
    "source": "ONLINE",
    "helmetsRequested": 1,
    "bill": { "rentalAmount": 499, "helmetCharges": 50, "cautionDeposit": 1000, "subtotal": 1549, "lateFee": 0 }
  }
}
```

---

### POST `/employee/bookings/offline`

Create a walk-in booking (cash/UPI). **Requires EMPLOYEE or OWNER role.**

**Request:**
```json
{
  "customerName": "Amit Sharma",
  "customerPhone": "9988776655",
  "bikeId": "bike_uuid_002",
  "durationType": "EIGHT_HOURS",
  "startTime": "2026-04-06T10:00:00Z",
  "helmetsRequested": 0,
  "paymentMethod": "CASH"
}
```

**Response (201):**
```json
{
  "success": true,
  "booking": {
    "id": "booking_uuid_999",
    "bookingCode": "SR-X9Y8Z7",
    "status": "CONFIRMED",
    "source": "OFFLINE",
    "startTime": "2026-04-06T10:00:00.000Z",
    "expectedEndTime": "2026-04-06T18:00:00.000Z"
  }
}
```

---

### PATCH `/employee/bookings/:id/pickup`

Mark a booking as picked up (CONFIRMED → ACTIVE). **Requires EMPLOYEE or OWNER role.**

**Response (200):**
```json
{
  "success": true,
  "booking": {
    "id": "booking_uuid_789",
    "status": "ACTIVE"
  }
}
```

---

### PATCH `/employee/bookings/:id/return`

Process a bike return with optional damage deduction. **Requires EMPLOYEE or OWNER role.**

**Request:**
```json
{
  "damageDeduction": 500,
  "damageNotes": "Minor scratch on left panel"
}
```

**Response (200):**
```json
{
  "success": true,
  "booking": {
    "id": "booking_uuid_789",
    "status": "COMPLETED",
    "actualEndTime": "2026-04-07T11:30:00.000Z"
  },
  "bill": {
    "rentalAmount": 499,
    "helmetCharges": 50,
    "cautionDeposit": 1000,
    "lateFee": 125,
    "damageDeduction": 500,
    "damageNotes": "Minor scratch on left panel",
    "refundAmount": 375,
    "subtotal": 1174
  }
}
```

---

### PATCH `/employee/bookings/:id/cancel`

Cancel a booking with full refund. **Requires EMPLOYEE or OWNER role.**

**Request:**
```json
{
  "reason": "Customer requested cancellation"
}
```

**Response (200):**
```json
{
  "success": true,
  "booking": { "id": "booking_uuid_789", "status": "CANCELLED" },
  "message": "Booking cancelled. Refund initiated."
}
```

---

### GET `/employee/bookings/:id/bill`

Get the bill for a booking. **Requires EMPLOYEE or OWNER role.**

**Response (200):**
```json
{
  "success": true,
  "bill": {
    "id": "bill_uuid_111",
    "bookingId": "booking_uuid_789",
    "booking": {
      "bike": { "name": "Honda Activa 6G" },
      "customer": { "name": "Rahul Kumar", "phone": "9876543210" }
    },
    "rentalAmount": 499,
    "helmetCharges": 50,
    "cautionDeposit": 1000,
    "subtotal": 1549,
    "lateFee": 0,
    "damageDeduction": 0,
    "refundAmount": 0,
    "payments": [
      {
        "id": "pay_uuid_001",
        "type": "BOOKING_PAYMENT",
        "amount": 1549,
        "status": "COMPLETED",
        "method": "STRIPE"
      }
    ]
  }
}
```

---

### GET `/employee/bikes`

List all bikes with current status and active bookings. **Requires EMPLOYEE or OWNER role.**

**Response (200):**
```json
{
  "success": true,
  "bikes": [
    {
      "id": "bike_uuid_001",
      "name": "Honda Activa 6G",
      "model": "110cc Scooter",
      "registrationNumber": "JH 01 AB 1234",
      "status": "OUT",
      "bookings": [
        {
          "id": "booking_uuid_789",
          "status": "ACTIVE",
          "customer": { "name": "Rahul Kumar", "phone": "9876543210" }
        }
      ]
    }
  ]
}
```

---

### PATCH `/employee/bikes/:id/repair`

Mark a bike as under repair. **Requires EMPLOYEE or OWNER role.**

**Response (200):**
```json
{
  "success": true,
  "bike": { "id": "bike_uuid_001", "status": "REPAIR" }
}
```

---

### PATCH `/employee/bikes/:id/available`

Mark a bike as available again. **Requires EMPLOYEE or OWNER role.**

**Response (200):**
```json
{
  "success": true,
  "bike": { "id": "bike_uuid_001", "status": "AVAILABLE" }
}
```

---

## Owner Panel

### GET `/owner/dashboard`

Dashboard summary stats. **Requires OWNER role.**

**Response (200):**
```json
{
  "success": true,
  "stats": {
    "totalRevenue": 125000,
    "totalBookings": 87,
    "activeBookings": 5,
    "totalBikes": 15,
    "todayBookings": 3,
    "todayRevenue": 4500
  }
}
```

---

### GET `/owner/analytics/daily`

Daily revenue breakdown. **Requires OWNER role.**

**Query Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `startDate` | ISO Date | No | Start date (default: 30 days ago) |
| `endDate` | ISO Date | No | End date (default: today) |

**Response (200):**
```json
{
  "success": true,
  "data": [
    { "date": "2026-04-01", "revenue": 4500, "bookings": 3 },
    { "date": "2026-04-02", "revenue": 6200, "bookings": 5 },
    { "date": "2026-04-03", "revenue": 3800, "bookings": 2 }
  ]
}
```

---

### GET `/owner/analytics/monthly`

Monthly revenue breakdown for a given year. **Requires OWNER role.**

**Query Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `year` | Number | No | Year (default: current year) |

**Response (200):**
```json
{
  "success": true,
  "data": [
    { "month": 1, "revenue": 45000, "bookings": 32 },
    { "month": 2, "revenue": 52000, "bookings": 38 },
    { "month": 3, "revenue": 61000, "bookings": 45 }
  ]
}
```

---

### POST `/owner/staff`

Add a new employee. **Requires OWNER role.**

**Request:**
```json
{
  "name": "Priya Singh",
  "email": "priya@snaprides.com",
  "password": "Password123"
}
```

**Response (201):**
```json
{
  "success": true,
  "staff": {
    "id": "staff_uuid_789",
    "name": "Priya Singh",
    "email": "priya@snaprides.com",
    "role": "EMPLOYEE",
    "isActive": true
  }
}
```

**Error (409):**
```json
{
  "success": false,
  "message": "An account with this email already exists."
}
```

---

### GET `/owner/staff`

List all employees. **Requires OWNER role.**

**Response (200):**
```json
{
  "success": true,
  "staff": [
    {
      "id": "staff_uuid_789",
      "name": "Priya Singh",
      "email": "priya@snaprides.com",
      "role": "EMPLOYEE",
      "isActive": true,
      "createdAt": "2026-03-15T10:00:00.000Z"
    }
  ]
}
```

---

### DELETE `/owner/staff/:id`

Deactivate an employee (soft delete). **Requires OWNER role.**

**Response (200):**
```json
{
  "success": true,
  "message": "Employee deactivated."
}
```

**Error (403):**
```json
{
  "success": false,
  "message": "Cannot remove an owner."
}
```

---

### POST `/owner/bikes`

Add a new bike to the fleet. **Requires OWNER role.**

**Request:**
```json
{
  "name": "Honda Activa 6G",
  "model": "110cc Scooter",
  "registrationNumber": "JH 01 AB 1234",
  "imageUrl": "https://example.com/activa.jpg",
  "price8hrs": 299,
  "priceDay": 499,
  "priceWeek": 2499,
  "priceMonth": 7999,
  "cautionDeposit": 1000
}
```

**Response (201):**
```json
{
  "success": true,
  "bike": {
    "id": "bike_uuid_new",
    "name": "Honda Activa 6G",
    "model": "110cc Scooter",
    "registrationNumber": "JH 01 AB 1234",
    "status": "AVAILABLE",
    "price8hrs": 299,
    "priceDay": 499,
    "priceWeek": 2499,
    "priceMonth": 7999,
    "cautionDeposit": 1000
  }
}
```

---

### GET `/owner/bikes`

List all bikes (including decommissioned). **Requires OWNER role.**

**Response (200):**
```json
{
  "success": true,
  "bikes": [
    {
      "id": "bike_uuid_001",
      "name": "Honda Activa 6G",
      "model": "110cc Scooter",
      "registrationNumber": "JH 01 AB 1234",
      "status": "AVAILABLE",
      "price8hrs": 299,
      "priceDay": 499,
      "priceWeek": 2499,
      "priceMonth": 7999,
      "cautionDeposit": 1000
    }
  ]
}
```

---

### PUT `/owner/bikes/:id`

Update bike details and pricing. **Requires OWNER role.**

**Request:**
```json
{
  "name": "Honda Activa 6G (Updated)",
  "priceDay": 549,
  "priceWeek": 2799
}
```

**Response (200):**
```json
{
  "success": true,
  "bike": {
    "id": "bike_uuid_001",
    "name": "Honda Activa 6G (Updated)",
    "priceDay": 549,
    "priceWeek": 2799
  }
}
```

---

### DELETE `/owner/bikes/:id`

Decommission a bike (soft delete). **Requires OWNER role.**

**Response (200):**
```json
{
  "success": true,
  "message": "Bike decommissioned."
}
```

**Error (400):**
```json
{
  "success": false,
  "message": "Cannot decommission a bike with active bookings."
}
```

---

### GET `/owner/config`

Get current platform configuration. **Requires OWNER role.**

**Response (200):**
```json
{
  "success": true,
  "config": {
    "id": "config_uuid_001",
    "helmetPrice": 50,
    "lateFeePerHour": 50,
    "maxLateFeeCap": 1000
  }
}
```

---

### PUT `/owner/config`

Update platform configuration. **Requires OWNER role.**

**Request:**
```json
{
  "helmetPrice": 75,
  "lateFeePerHour": 100,
  "maxLateFeeCap": 1500
}
```

**Response (200):**
```json
{
  "success": true,
  "config": {
    "id": "config_uuid_001",
    "helmetPrice": 75,
    "lateFeePerHour": 100,
    "maxLateFeeCap": 1500
  }
}
```

---

## Webhooks

### POST `/webhooks/stripe`

Stripe payment webhook for handling checkout.session.completed events.

> **Note:** This endpoint requires the raw request body for Stripe signature verification.
> The `express.raw({ type: 'application/json' })` middleware is applied before JSON parsing.

**Headers:**
```
stripe-signature: t=...,v1=...,v0=...
Content-Type: application/json
```

**Handled Events:**
- `checkout.session.completed` — Marks booking as CONFIRMED, sends SMS confirmation

**Response (200):**
```json
{ "received": true }
```

---

## Common Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "message": "Human-readable error message"
}
```

**HTTP Status Codes:**
| Code | Meaning |
|------|---------|
| 400 | Bad Request — Invalid input or missing fields |
| 401 | Unauthorized — Invalid credentials or expired session |
| 403 | Forbidden — Insufficient permissions (wrong role) |
| 404 | Not Found — Resource doesn't exist |
| 409 | Conflict — Duplicate resource (e.g., email already exists) |
| 500 | Internal Server Error — Unexpected server error |

---

## Enums Reference

| Enum | Values |
|------|--------|
| StaffRole | `EMPLOYEE`, `OWNER` |
| BikeStatus | `AVAILABLE`, `OUT`, `REPAIR`, `DECOMMISSIONED` |
| DurationType | `EIGHT_HOURS`, `DAY`, `WEEK`, `MONTH` |
| BookingStatus | `PENDING_PAYMENT`, `CONFIRMED`, `ACTIVE`, `COMPLETED`, `CANCELLED` |
| BookingSource | `ONLINE`, `OFFLINE` |
| PaymentType | `BOOKING_PAYMENT`, `REFUND`, `ADDITIONAL_CHARGE` |
| PaymentStatus | `PENDING`, `COMPLETED`, `FAILED`, `REFUNDED` |
| PaymentMethod | `STRIPE`, `CASH`, `UPI` |
