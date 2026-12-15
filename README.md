# Task Management System

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and set `DATABASE_URL`.

3. Apply the database migration:

   ```bash
   npm run db:migrate
   ```

4. Seed the database:

   ```bash
   npm run db:seed
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```
