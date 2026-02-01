# Financius - AI Finance Platform

## Project Objective

Financius helps users manage personal finances with clarity. The app brings
accounts, transactions, budgets, and AI insights into a single dashboard so
users can track spending, plan budgets, and make smarter money decisions with
less manual effort.

## What the App Does

- Unifies all accounts and transactions in one view.
- Helps users set budgets and track progress in real time.
- Automates data entry with AI receipt scanning.
- Surfaces trends through charts and category breakdowns.
- Provides guidance via an AI financial coach.
- Sends alerts when spending crosses thresholds.

## Product Demo

Watch the demo video here:
[Financius product demo (Google Drive)](https://drive.google.com/file/d/14UE_67trlIy0HLKqjUG3_QOnFynzW2di/view?usp=sharing)

## Tech Stack

- Next.js (App Router) + React
- Tailwind CSS + shadcn/ui
- Prisma ORM + PostgreSQL
- Clerk authentication
- Inngest for background jobs
- Arcjet for request protection
- Gemini API for AI features (coach + receipt scanning)
- Resend for email alerts
- Recharts for data visualization
- Lucide icons

## Design Choices

- **App Router + server actions:** keeps data fetching close to the UI and
  enables fast, secure server-side operations.
- **Component-driven UI:** reusable, composable components for consistent
  layouts (cards, tables, forms, charts).
- **Data-first dashboards:** charts and tables surface trends and anomalies
  quickly without overwhelming the user.
- **Inline editing:** budget updates and transaction edits minimize navigation.
- **Progressive disclosure:** advanced controls (filters, recurring schedules,
  alert settings) are available when needed without cluttering the core flow.

## Core Features

- **Multi-account management:** create accounts, set a default, and track
  balances in one place.
- **Transaction tracking:** search, filter, sort, edit, delete, and bulk delete.
- **Recurring transactions:** schedule daily/weekly/monthly/yearly entries.
- **Budget planning:** set monthly budgets and track spend against targets.
- **Analytics dashboards:** income vs. expense charts and category breakdowns.
- **AI receipt scanner:** auto-extract amount, date, category, and description.
- **Financial coach chat:** ask questions with full account context.
- **Alert control center:** threshold and frequency-based budget alerts.

## Key User Flows

- **Onboarding:** sign up with Clerk and land on the dashboard.
- **Create account:** add a checking/savings account and mark it as default.
- **Add transaction:** manual entry or AI receipt scan; optional recurring rules.
- **Analyze spending:** view account charts and category breakdowns.
- **Adjust budget:** edit budget inline and monitor usage.
- **Configure alerts:** set budget thresholds and notification frequency.

## Data Model Overview

- **User:** authenticated via Clerk, owns accounts, budgets, and settings.
- **Account:** name, type, balance, default flag; linked to transactions.
- **Transaction:** income/expense, category, date, recurring metadata, status.
- **Budget:** single monthly budget with last alert metadata.
- **Alert settings:** threshold, frequency, enabled flag, optional account scope.

## Project Structure (High-Level)

- `app/` - Next.js routes (auth, dashboard, transactions, accounts, API routes)
- `actions/` - server actions for data mutations and reads
- `components/` - reusable UI + domain components
- `data/` - static data (categories, landing content)
- `prisma/` - schema and migrations
- `lib/` - shared utilities (db, guards, inngest, arcjet)

## Environment Variables

Create a `.env` file with the following variables:

```
DATABASE_URL=
DIRECT_URL=

NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/onboarding
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/onboarding

GEMINI_API_KEY=

RESEND_API_KEY=

ARCJET_KEY=
```

## Local Development

```
npm install
npm run dev
```

## Notes

- AI features require valid Gemini API credentials.
- Email alerts require Resend configuration.
- Postgres is required for Prisma (local or hosted).
