# Creator Dashboard Platform

A comprehensive internal dashboard for creators to manage social media accounts, track performance metrics, and view payout information.

## Features

- **Secure Creator Login**: Email/password authentication via Supabase
- **Social Account Integration**: Connect Instagram and TikTok accounts via OAuth
- **Live Performance Dashboard**: Real-time metrics for engagement, reach, and views
- **In-Depth Analytics**: Detailed charts and insights with historical data
- **Payout Tracking**: View past and upcoming payouts
- **Admin Tools**: Manage creators and payouts from centralized admin panel

## Tech Stack

- **Frontend**: Next.js 14 (App Router) with TypeScript and Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Edge Functions)
- **Deployment**: Vercel (zero-config)
- **Charts**: Recharts
- **Social APIs**: Instagram Basic Display API, TikTok Business API

## Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up Supabase**:
   - Create a new Supabase project at https://supabase.com
   - Run the migration file `supabase/migrations/001_initial_schema.sql` in your Supabase SQL editor
   - Get your Supabase URL and anon key from project settings

3. **Configure environment variables**:
   - Copy `.env.local.example` to `.env.local`
   - Fill in your Supabase credentials:
     ```
     NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
     SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
     ```

4. **Set up Social Media APIs**:
   - **Instagram**: Create an app at https://developers.facebook.com
     - Get App ID and App Secret
     - Set redirect URI to `http://localhost:3000/api/auth/instagram/callback`
   - **TikTok**: Create an app at https://developers.tiktok.com
     - Get Client Key and Client Secret
     - Set redirect URI to `http://localhost:3000/api/auth/tiktok/callback`
   - Add credentials to `.env.local`

5. **Run the development server**:
   ```bash
   npm run dev
   ```

6. **Create your first admin user**:
   - Sign up via Supabase Auth (you may need to enable email signup in Supabase dashboard)
   - Update the user's role to 'admin' in the `profiles` table:
     ```sql
     UPDATE profiles SET role = 'admin' WHERE email = 'your-email@example.com';
     ```

## Project Structure

```
/app
  /(auth)/login          # Login page
  /(dashboard)           # Creator dashboard pages
    /dashboard           # Main dashboard
    /analytics           # Analytics page
    /payouts             # Payouts page
  /(admin)/admin         # Admin panel
    /creators            # Creator management
    /payouts             # Payout management
  /api                   # API routes
    /auth                # OAuth callbacks
    /sync                # Data sync endpoint
/components
  /dashboard             # Dashboard components
  /admin                 # Admin components
/lib
  /supabase              # Supabase client config
  /api                   # Social media API clients
/supabase
  /migrations            # Database migrations
  /functions             # Edge functions
```

## Data Sync

The platform includes a data sync API endpoint (`/api/sync`) that fetches the latest metrics from connected social media accounts. This can be:

- Called manually by admins
- Scheduled via cron jobs (Vercel Cron or external service)
- Triggered via Supabase Edge Functions

## Deployment

1. Push your code to GitHub
2. Import the project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

The platform is designed to work entirely on serverless infrastructure, requiring no backend server maintenance.

## Notes

- Instagram API requires a Business or Creator account for full insights
- TikTok API requires approval for production use
- Token refresh mechanisms are implemented but may need adjustment based on API changes
- Real-time subscriptions work automatically when data is updated in Supabase
