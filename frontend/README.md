# CampusBite Frontend

React + Vite + Tailwind CSS v4 frontend for CampusBite (Smart Cafeteria Pre-Ordering System).

## Setup & Running

```bash
cd frontend
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Run ESLint:

```bash
npm run lint
```

## Backend Integration

By default, the menu and owner management pages connect to `http://localhost:5000/api` (configurable via `VITE_API_URL`) and fall back to sample data if the backend is offline.
