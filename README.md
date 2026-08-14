# AgricultureSupplyChain

A full-stack Agriculture Supply Chain Management System built with Next.js, Node.js, and MySQL. It includes an Express API backend, a Next.js frontend dashboard, and utilities for managing farmers, buyers, crops, warehouses, logistics, and transactions.

## Repository structure

- `backend/` - Node.js + Express API server
- `frontend/` - Next.js user interface
- `query/` - extra SQL/query assets or scripts

## Prerequisites

- Node.js 18+ installed
- MySQL server running
- Git and GitHub access

## Backend setup

1. Open a terminal and navigate to the backend directory:

   ```bash
   cd backend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file in `backend/` with the required environment variables:

   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=oreo
   DB_NAME=agriculturesupplychain
   PORT=5000
   JWT_SECRET=your_jwt_secret
   ```

4. Create the MySQL database if it does not already exist:

   ```sql
   CREATE DATABASE agriculturesupplychain;
   ```

5. Seed the database with sample data (optional):

   ```bash
   npm run seed
   ```

6. Start the backend server:

   ```bash
   npm start
   ```

7. The API will be available at:

   ```
   http://localhost:5000
   ```

## Frontend setup

1. Open a separate terminal and navigate to the frontend directory:

   ```bash
   cd frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env.local` file in `frontend/` to point the app at the backend API (optional):

   ```env
   NEXT_PUBLIC_API_BASE=http://localhost:5000
   ```

   If this variable is not set, the frontend defaults to `http://localhost:5000`.

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the app in your browser:

   ```
   http://localhost:3000
   ```

## Available scripts

### Backend

- `npm start` - start the API server
- `npm run seed` - seed the database with sample data

### Frontend

- `npm run dev` - start Next.js in development mode
- `npm run build` - build the production app
- `npm run start` - run the built app
- `npm run lint` - run ESLint checks

## Notes

- The backend requires `JWT_SECRET` to be defined in `backend/.env`.
- The frontend communicates with the backend via `NEXT_PUBLIC_API_BASE`.
- If you change backend port or API host, update the frontend environment variable accordingly.
