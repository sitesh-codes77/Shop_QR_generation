# Deployment Guide: Frontend on Vercel, Backend on Render

This project is ready to deploy. It contains:
- `frontend/` — React + Vite application
- `backend/` — Express API with MongoDB connection
- `backend/.env.example` and `frontend/.env.example` for local development
- `render.yaml` configured to deploy the backend service from the `upi-shop-pwa` folder

> Use this guide to deploy the frontend to Vercel and the backend to Render, starting from a GitHub push and including MongoDB Atlas cluster setup.

---

## 1. Prepare the GitHub repository

1. Open a terminal at `outputs/upi-shop-pwa`.
2. If this is a new project, initialize git:
   ```bash
   git init
   git add .
   git commit -m "Initial commit for UPI Shop PWA"
   ```
3. Create a GitHub repository in your GitHub account.
4. Add the remote and push:
   ```bash
   git remote add origin https://github.com/<your-user>/<your-repo>.git
   git branch -M main
   git push -u origin main
   ```
5. Confirm the code appears on GitHub under the correct branch.

> If your repository already exists, skip `git init` and use `git remote add origin` only if the remote is not set.

---

## 2. Create the MongoDB Atlas cluster

### 2.1 Create a cluster
1. Sign in to MongoDB Atlas.
2. Click `Build a Cluster` or `Create a new cluster`.
3. Choose the free tier (`M0`) or paid tier as needed.
4. Choose a region close to your Render region (for lower latency).
5. Create the cluster and wait until it is ready.

### 2.2 Create a database user
1. In Atlas, go to `Database Access`.
2. Click `Add New Database User`.
3. Enter a username and password.
4. Give the user `Read and write to any database`.
5. Save the user.

### 2.3 Add network access
1. In Atlas, go to `Network Access`.
2. Click `Add IP Address`.
3. For easiest setup, add `0.0.0.0/0` temporarily.
4. Save and wait for the access list to update.

### 2.4 Copy the connection string
1. In Atlas, go to `Clusters` and click `Connect`.
2. Choose `Connect your application`.
3. Copy the connection string.
4. Replace placeholders in the string:
   - `<username>` with your Atlas username
   - `<password>` with your Atlas password
   - `<cluster-url>` with your Atlas host name

Example:
```env
MONGO_URI=mongodb+srv://atlasUser:atlasPass@cluster0.abcd123.mongodb.net/upi-shop-pwa?retryWrites=true&w=majority
```

---

## 3. Set up local `.env` files for development

### 3.1 Backend local env
1. Copy `backend/.env.example` to `backend/.env`.
2. Edit `backend/.env` with your values:
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/upi-shop-pwa?retryWrites=true&w=majority
   JWT_SECRET=<a-long-random-secret>
   CLIENT_ORIGIN=http://localhost:5173
   ```
3. Do not commit `backend/.env` to GitHub.

### 3.2 Frontend local env
1. Copy `frontend/.env.example` to `frontend/.env`.
2. Edit `frontend/.env`:
   ```env
   VITE_API_BASE_URL=http://localhost:5000
   ```
3. Do not commit `frontend/.env` to GitHub.

### 3.3 Verify `.env` is ignored
1. Confirm that `.gitignore` includes env files or add them manually.
2. Example `.gitignore` entries:
   ```gitignore
   backend/.env
   frontend/.env
   ```

---

## 4. Verify locally before deployment

### 4.1 Backend
1. Open terminal in `outputs/upi-shop-pwa/backend`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start locally:
   ```bash
   npm run dev
   ```
4. In a browser or API tool, check:
   ```
   http://localhost:5000/api/health
   ```

### 4.2 Frontend
1. Open terminal in `outputs/upi-shop-pwa/frontend`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start locally:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:5173` and verify the app loads.

---

## 5. Deploy backend to Render

### 5.1 Connect Render to GitHub
1. Sign in to Render.
2. Click `New` → `Web Service`.
3. Connect your GitHub account if needed.
4. Select your repository.

### 5.2 Configure the Render service
1. Set the branch to `main`.
2. If Render asks for the root directory, choose:
   - `outputs/upi-shop-pwa`
3. Set these options:
   - Environment: `Node` / `Node 20+`
   - Plan: `Free` (or your preferred plan)
   - Build Command: `cd backend && npm install`
   - Start Command: `cd backend && npm start`
4. Add env vars in Render dashboard:
   - `NODE_ENV=production`
   - `MONGO_URI=<your Atlas connection string>`
   - `JWT_SECRET=<a-long-random-secret>`
   - `CLIENT_ORIGIN=https://<your-vercel-domain>`
5. Save and deploy.

> If Render uses `render.yaml` from the repository, the file at `outputs/upi-shop-pwa/render.yaml` is already configured to build from `backend`.

### 5.3 Confirm backend deployment
1. After deploy completes, copy the Render service URL.
2. Visit `/api/health` to verify:
   ```
   https://<your-render-service>.onrender.com/api/health
   ```
3. Keep this Render URL for the frontend API base URL.

---

## 6. Deploy frontend to Vercel

### 6.1 Connect Vercel to GitHub
1. Sign in to Vercel.
2. Click `New Project`.
3. Import your GitHub repository.
4. When asked for root directory, choose:
   - `outputs/upi-shop-pwa/frontend`

### 6.2 Configure Vercel build settings
1. Set the framework preset to `Vite` or `Other`.
2. Set Build Command:
   ```bash
   npm run build
   ```
3. Set Output Directory:
   ```bash
   dist
   ```
4. Add Environment Variables:
   - `VITE_API_BASE_URL=https://<your-render-service>.onrender.com`
5. Set the production branch to `main`.
6. Deploy the project.

### 6.3 Confirm frontend deployment
1. After deploy finishes, open the Vercel URL.
2. Verify the app loads successfully.
3. The app should call the backend using the Render URL.

---

## 7. Final production environment variables

### Render backend
- `NODE_ENV=production`
- `MONGO_URI=<Atlas connection string>`
- `JWT_SECRET=<secure random secret>`
- `CLIENT_ORIGIN=https://<your-vercel-domain>`

### Vercel frontend
- `VITE_API_BASE_URL=https://<your-render-service>.onrender.com`

---

## 8. After deployment checks

1. Open the deployed frontend URL.
2. Log in and perform a transaction flow.
3. Confirm the backend is successfully saving data in MongoDB.
4. If you see CORS errors, ensure `CLIENT_ORIGIN` matches your Vercel domain.

---

## 9. Optional: Add a custom domain

### Vercel
1. In Vercel, go to your project settings.
2. Add a custom domain and verify ownership.
3. Update `CLIENT_ORIGIN` in Render to the custom domain.

### Render
1. In Render, add a custom domain if you plan to use one.
2. Update Vercel `VITE_API_BASE_URL` if the backend domain changes.

---

## 10. Notes

- Never commit `.env` files to GitHub.
- Use the local `.env` files only for development.
- The backend server listens on `process.env.PORT` and works on Render.
- The frontend uses `VITE_API_BASE_URL` for the API base URL.
- If your backend deploy URL changes, update Vercel env var and redeploy.
