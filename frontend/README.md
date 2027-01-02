# PustakaIn Frontend

## Development

Start the Laravel API from `backend` on port `8001`, then run the frontend:

```powershell
php artisan serve --port=8001
npm install
npm run dev
```

The Vite development server proxies `/api` requests to `http://127.0.0.1:8001`. Set `VITE_API_PROXY_TARGET` if Laravel uses a different address.

The member-registration QR points to `/pendaftaran-anggota` on the current frontend origin. To scan the QR from a phone during development, start Vite with `npm run dev -- --host 0.0.0.0` and open the site using the computer's LAN IP instead of `localhost`.

## Production

Serve the frontend and Laravel API on the same origin, or configure a reverse proxy that forwards `/api` requests to Laravel.

## Checks

```powershell
npm run build
npm run lint
```
