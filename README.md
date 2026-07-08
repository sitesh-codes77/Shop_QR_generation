# UPI Shop PWA

A MERN-style Progressive Web App for generating shop UPI QR codes, saving each generated amount, and checking totals by date range.

## Project Structure

```txt
upi-shop-pwa/
  backend/
    server.js
    models/
      User.js
      Transaction.js
    middleware/
      auth.js
    routes/
      auth.js
      transactions.js
  frontend/
    public/
      manifest.webmanifest
      service-worker.js
      icons/icon.svg
    src/
      components/
        Login.jsx
        PosDashboard.jsx
        AnalyticsView.jsx
      services/api.js
      utils/
        dates.js
        session.js
        upi.js
      App.jsx
      main.jsx
      styles.css
```

## Backend Setup

Create `backend/.env` from `backend/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/upi-shop-pwa?retryWrites=true&w=majority
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_ORIGIN=http://localhost:5173
```

Then run:

```bash
cd backend
npm install
npm run dev
```

The backend exposes:

- `POST /api/auth/setup` - creates the shop user or logs in an existing UPI ID, returns a JWT with `expiresIn: "90d"`.
- `POST /api/auth/login` - traditional login route.
- `GET /api/auth/me` - verifies the stored token.
- `POST /api/transactions` - saves a generated QR amount for the logged-in user.
- `GET /api/transactions/total?startDate=<iso>&endDate=<iso>` - returns total generated amount and count.

## Frontend Setup

Create `frontend/.env` from `frontend/.env.example`:

```env
VITE_API_BASE_URL=http://localhost:5000
```

Then run:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## MongoDB Atlas Notes

Create a MongoDB Atlas cluster, add a database user, and allow your development IP address in Network Access. Paste the Atlas connection string into `MONGO_URI`.

## Production Notes

- Use a long random `JWT_SECRET`.
- Restrict `CLIENT_ORIGIN` to your deployed frontend origin.
- Serve the frontend over HTTPS so the PWA service worker can work outside localhost.
- Generated QR transactions are recorded when the QR is generated, not when payment confirmation happens.
