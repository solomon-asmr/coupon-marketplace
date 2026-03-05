# Digital Coupon Marketplace

A backend system for a digital marketplace that sells coupon-based products
through two channels: direct customers (via frontend) and external resellers
(via REST API).

## Tech Stack

- **Backend:** Node.js, Express.js
- **Frontend:** React (Vite)
- **Database:** MongoDB (Mongoose ODM)
- **Containerization:** Docker & Docker Compose
- **Authentication:** Bearer Token

## Architecture

The project follows a layered architecture pattern:
Controllers → Services → Repositories → Database

- **Controllers** handle HTTP requests and responses
- **Services** contain business logic and validation
- **Repositories** handle database operations
- **Middlewares** handle authentication and error formatting

## Project Structure

coupon-marketplace/
├── backend/
│ ├── src/
│ │ ├── config/ # Database connection
│ │ ├── controllers/ # Request handlers (admin, reseller, customer)
│ │ ├── middlewares/ # Auth & error handling
│ │ ├── models/ # Mongoose schemas
│ │ ├── repositories/ # Database operations
│ │ ├── routes/ # API route definitions
│ │ ├── services/ # Business logic
│ │ ├── utils/ # Custom error classes
│ │ └── server.js # App entry point
│ ├── Dockerfile
│ └── .env.example
├── frontend/
│ ├── src/
│ │ ├── api.js # API helper functions
│ │ ├── AdminPage.jsx # Admin panel component
│ │ ├── CustomerPage.jsx # Customer store component
│ │ ├── App.jsx # Main app with navigation
│ │ └── main.jsx # Entry point
│ ├── Dockerfile
│ └── nginx.conf
├── docker-compose.yml
└── README.md

## Getting Started

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop) installed and running

### Setup

1. Clone the repository:

```bash
   git clone https://github.com/YOUR-USERNAME/coupon-marketplace.git
   cd coupon-marketplace
```

2. Create the environment file:

```bash
   cp backend/.env.example backend/.env
```

3. (Optional) Edit `backend/.env` to set your own reseller token:
   RESELLER_TOKEN=your-secret-token-here

4. Build and start the application:

```bash
   docker-compose up --build
```

5. Access the application:
   - **Frontend:** http://localhost:3000
   - **Backend API:** http://localhost:5000

### Stopping the Application

```bash
docker-compose down
```

To also remove the database data:

```bash
docker-compose down -v
```

## Features

### Admin Panel (Frontend)

- Create new coupon products with pricing
- View all products (including sold status)
- Delete products

### Customer Store (Frontend)

- Browse available (unsold) coupons
- Purchase coupons
- View coupon code after successful purchase

### Reseller API (REST)

- Token-based authentication (Bearer)
- Browse available products
- Purchase products with price validation

## API Documentation

### Reseller API Endpoints

All reseller endpoints require authentication:
Authorization: Bearer <token>

#### Get Available Products

GET /api/v1/products

Response 200:

```json
[
  {
    "id": "product-uuid",
    "name": "Amazon $100 Coupon",
    "description": "Gift card",
    "image_url": "https://...",
    "price": 100.0
  }
]
```

#### Get Product By ID

GET /api/v1/products/{productId}

Response 200:

```json
{
  "id": "product-uuid",
  "name": "Amazon $100 Coupon",
  "description": "Gift card",
  "image_url": "https://...",
  "price": 100.0
}
```

Response 404:

```json
{
  "error_code": "PRODUCT_NOT_FOUND",
  "message": "Product not found"
}
```

#### Purchase Product

POST /api/v1/products/{productId}/purchase

Request:

```json
{
  "reseller_price": 120.0
}
```

Success Response 200:

```json
{
  "product_id": "product-uuid",
  "final_price": 120.0,
  "value_type": "STRING",
  "value": "ABCD-1234"
}
```

Error Responses:

```json
{"error_code": "PRODUCT_NOT_FOUND", "message": "Product not found"}              // 404
{"error_code": "PRODUCT_ALREADY_SOLD", "message": "Product has already been sold"} // 409
{"error_code": "RESELLER_PRICE_TOO_LOW", "message": "Reseller price is below..."}  // 400
{"error_code": "UNAUTHORIZED", "message": "Missing or invalid token"}              // 401
```

### Admin API Endpoints

#### Create Product

POST /api/admin/products

Request:

```json
{
  "name": "Amazon $100 Gift Card",
  "description": "Redeemable Amazon gift card",
  "image_url": "https://example.com/amazon.jpg",
  "cost_price": 80,
  "margin_percentage": 25,
  "value_type": "STRING",
  "value": "ABCD-1234-EFGH-5678"
}
```

#### Get All Products

GET /api/admin/products

#### Get Product By ID

GET /api/admin/products/{id}

#### Update Product

PUT /api/admin/products/{id}

#### Delete Product

DELETE /api/admin/products/{id}

### Customer API Endpoints

#### Get Available Products

GET /api/customer/products

#### Purchase Product

POST /api/customer/products/{productId}/purchase

## Business Rules

### Pricing

- `minimum_sell_price = cost_price × (1 + margin_percentage / 100)`
- Example: cost_price=80, margin_percentage=25 → minimum_sell_price=100
- Pricing fields are calculated server-side and cannot be set externally

### Purchase Rules

- Products can only be sold once (enforced atomically)
- Reseller price must be ≥ minimum_sell_price
- Direct customers pay the minimum_sell_price
- Coupon value is only revealed after successful purchase

### Security

- Reseller API requires Bearer token authentication
- Internal pricing (cost_price, margin_percentage) is never exposed to resellers or customers
- Mass assignment protection prevents unauthorized field manipulation

## Design Decisions

- **Single Product model with type field:** Instead of using inheritance/discriminators,
  a single model with a `type` enum allows future extension to new product types
  while keeping the current implementation simple.

- **Atomic purchases:** Uses MongoDB's `findOneAndUpdate` with conditions to prevent
  race conditions and double-selling.

- **Layered architecture:** Separates HTTP concerns (controllers), business logic
  (services), and data access (repositories) for maintainability and testability.

- **Simple token auth:** Uses a hardcoded Bearer token for the scope of this exercise.
  In production, this would be replaced with JWT or OAuth.
