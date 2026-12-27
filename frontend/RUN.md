# CampusBite: Order Management (Pralov)

Needs Node 22.13 or newer.

    cd backend && npm install && npm start      # http://localhost:5000
    cd frontend && npm install && npm run dev   # http://localhost:5173

| Method | Path | Purpose |
|---|---|---|
| POST | /api/orders | Create order: {studentId, pickupTime, note, items:[{food_id, quantity}]} |
| GET | /api/orders?student_id= | Order history |
| GET | /api/orders/:id | One order |
| PATCH | /api/orders/:id/status | {status}: Pending, Preparing, Ready for Pickup, Completed |
| POST | /api/orders/:id/cancel | Cancel a Pending or Preparing order |

Limits: login and wallet are still browser-only demos, and the API has no authentication.
