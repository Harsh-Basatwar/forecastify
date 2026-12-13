# Setting up a new Supabase project

Run these in **Supabase Dashboard → SQL Editor**, in this order.

1. **`01_schema.sql`** — all 157 tables, security rules, triggers, plus:
   - missing columns the app uses (`inventory.current_stock`, `sku`, `brand`, `purchase_price`; profile store fields)
   - a trigger that keeps `quantity` / `current_stock` / `available_stock` and `cost_price` / `purchase_price` in sync
   - a trigger that creates the full store profile when someone signs up
2. **Authentication → Users → Add user → Create new user**
   - Email `rahul@agrawalkirana.in`, any password, tick **Auto Confirm User**
3. **`02_demo_seed.sql`** — demo grocery store *Agrawal Kirana & General Store* (owner **Rahul Agrawal**, Kothrud, Pune):
   36 products, 18 customers, 110 sales over 45 days, khata accounts, 5 suppliers, 8 home deliveries, expenses.
   Dates are relative to the day you run it. Safe to re-run.

## Auth settings (Authentication → Sign In / Providers → Email)
- **Confirm email OFF** → new users go straight to the dashboard after sign-up (best for demos).
- **Confirm email ON** → users see "Check your email"; the link opens `/auth/callback`.
  Then also set **Authentication → URL Configuration → Site URL** to your domain and add
  `https://<your-domain>/auth/callback` (and `http://localhost:3000/auth/callback`) to **Redirect URLs**.

To regenerate the demo seed: `python scripts/make_demo_seed.py`.
