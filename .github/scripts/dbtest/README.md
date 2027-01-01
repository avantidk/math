# Testing the signed-in site on a local database

1. `service postgresql start`, then as the user postgres: `stub.sql` once (roles), `create database a`, in it `stub_db.sql` (a pretend `auth` and `storage`), `supabase/schema.sql`, `seed.sql` (accounts 1 to 7: admin, staff, free, free, premium, new, Avanti ID).
2. `t.sql` checks the rules of the database (limits, privacy, admin-only functions).
3. `mock.js` is a pretend Supabase for Playwright: `const M = require('./mock.js')('a'); const page = await M.as(browser, 4);` opens the site as account 4. Serve the repository with clean addresses on port 8123.
Nothing here touches the live database, and no private file may be saved here.
