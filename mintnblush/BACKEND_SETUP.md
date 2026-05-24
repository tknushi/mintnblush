# Connect Android app to phpMyAdmin (MySQL)

The app now saves plans and expenses to **MySQL** via the Laravel API (`mintnblush_db`).

## 1. Start MySQL (XAMPP)

- Open XAMPP → start **Apache** and **MySQL**
- In phpMyAdmin, confirm database **`mintnblush_db`** exists (see `backend/.env`)

## 2. Run migrations

In a terminal where `php` works (XAMPP shell or add PHP to PATH):

```bash
cd mintnblush/backend
php artisan migrate
```

If tables were created empty before, also run:

```bash
php artisan migrate
```

(the `2026_05_24_200000_add_columns_to_travel_tables` migration adds missing columns)

## 3. Start the API (must accept phone connections)

```bash
cd mintnblush/backend
php artisan serve --host=0.0.0.0 --port=8000
```

`--host=0.0.0.0` is required so your Android phone can reach your PC.

## 4. Configure the app URL

| Device | API URL |
|--------|---------|
| **Android emulator** | Default: `http://10.0.2.2:8000/api` (no config needed) |
| **Physical Android phone** | Create `mintnblush/.env` with your PC's Wi‑Fi IP |

Example `.env` (replace with your IP from `ipconfig`):

```
EXPO_PUBLIC_API_URL=http://192.168.1.105:8000/api
```

Restart Expo after changing `.env`:

```bash
cd mintnblush
npm start
```

## 5. Verify

1. Home screen shows **"Connected to MySQL"**
2. Create a plan in the app
3. In phpMyAdmin → `mintnblush_db` → **`travel_plans`** and **`expenses`** tables

## Troubleshooting

- **"Database offline"** on home → API not reachable; check `php artisan serve` and firewall
- **Physical phone** → PC and phone must be on the same Wi‑Fi; use LAN IP, not `localhost`
- **Cleartext HTTP** → enabled in `app.json` for Android (`usesCleartextTraffic`)
