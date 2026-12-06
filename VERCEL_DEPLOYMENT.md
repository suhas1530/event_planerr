# Deploy SAMBRAMA to Vercel

The public enquiry form and `/admin` dashboard use Vercel serverless API routes backed by MongoDB Atlas. Event and vendor dashboard sections are still sample content; enquiry records and their statuses are stored in MongoDB.

## 1. Prepare MongoDB Atlas

1. Create an Atlas project and cluster.
2. Create a database user with a strong password and read/write access to the application database.
3. In **Network Access**, allow connections from your deployment. Vercel functions do not have fixed outbound IPs on all plans. Prefer Vercel Secure Compute/static egress and restrict Atlas to those IPs when available. `0.0.0.0/0` permits connections from anywhere; only use it if necessary, with a unique strong database password and least-privilege database user.
4. Copy the Atlas connection string. Replace its username/password placeholders and URL-encode special characters in the credentials.

## 2. Add Vercel environment variables

Import the repository into Vercel and add these variables under **Project → Settings → Environment Variables** for each environment you deploy:

| Variable | Required | Value |
| --- | --- | --- |
| `MONGODB_URI` | Yes | Atlas connection string |
| `MONGODB_DB` | No | Database name; defaults to `sambrama` |
| `ADMIN_EMAIL` | Yes | Email for the first admin login |
| `ADMIN_PASSWORD` | Yes | Strong password for the first admin login (bcrypt supports up to 72 UTF-8 bytes) |
| `JWT_SECRET` | Yes | Random secret of at least 32 characters, used to sign the eight-hour admin session |

Generate a `JWT_SECRET` locally with `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"` and keep it private. Do not commit real credentials or add them to frontend/Vite-prefixed variables.

The first successful login using `ADMIN_EMAIL` and `ADMIN_PASSWORD` creates the admin record in MongoDB if the `admin_users` collection has no admin yet. The password is stored as a bcrypt hash. Later logins are checked against that stored hash; changing the environment password after the initial setup does not automatically change the stored admin password.

## 3. Build and deploy

Vercel reads `vercel.json`, runs `npm run build`, and serves the generated `dist` directory. Use Node.js 22 in the Vercel project settings. After adding or changing environment variables, redeploy so the serverless functions receive them.

## 4. Sign in and verify

1. Open `https://<your-domain>/admin`.
2. Sign in with the configured admin email and password.
3. Submit a test enquiry from the public contact form.
4. Confirm it appears in the admin **Enquiries** view and that changing its status persists after reloading.
5. Sign out and confirm the dashboard asks you to sign in again.

The admin session is held in an HTTP-only, `SameSite=Strict` cookie and is marked `Secure` in production. API failures are surfaced in the form or dashboard. MongoDB-backed behavior requires valid Atlas and Vercel environment configuration and cannot be verified against a live database from this repository alone.

## Local development

Copy `.env.example` to `.env.local` and fill in real values; do not commit `.env.local`. Vite alone serves the frontend and does not execute Vercel API functions, so use the Vercel CLI to exercise login and database-backed form submissions locally:

```sh
npm install
npm install --global vercel
vercel dev
```

Follow the CLI prompts to link the project and load the development environment variables. Keep Atlas network access limited to your development/deployment needs.
