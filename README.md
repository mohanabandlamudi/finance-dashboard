# Finance Dashboard UI

A clean and interactive finance dashboard built with **React + Vite** and **Tailwind CSS via PostCSS**.

## Overview

This project simulates a personal finance dashboard where users can:

- View key financial summary metrics
- Explore transaction data with filters, search, and sorting
- Understand spending through visualizations and simple insights
- Switch between roles to demonstrate basic role-based UI behavior
- Persist data locally and export transactions

## Tech Stack

- React (JavaScript)
- Vite
- Tailwind CSS (PostCSS integration)
- Recharts

## Features Implemented

### 1) Dashboard Overview

- Summary cards for:
  - Total Balance
  - Total Income
  - Total Expenses
- Time-based visualization:
  - Monthly balance trend (line chart)
- Categorical visualization:
  - Expense breakdown by category (pie chart)
- Additional comparison chart:
  - Monthly income vs expense (bar chart)

### 2) Transactions Section

- Transaction table with:
  - Date
  - Description
  - Category
  - Type (income/expense)
  - Amount
- Interactions:
  - Search
  - Type filtering
  - Sorting by date and amount
  - Export as CSV/JSON
- Graceful empty state if no matching records exist

### 3) Basic Role-Based UI (Frontend Simulation)

- Role switcher:
  - Viewer: read-only
  - Admin: can add, edit, and delete transactions
- Admin-only transaction management form and row actions

### 4) Insights Section

- Highest spending category
- Month-over-month spending change
- Savings health observation based on current net balance

### 5) State Management

Managed with React state/hooks:

- Transactions
- Role
- Search/filter/sort controls
- Derived analytics (summary, charts, insights) with memoization

### 6) UI/UX

- Clean card-based dashboard layout
- Responsive grid across desktop/tablet/mobile
- Empty-state handling for charts and transaction list
- Dark mode toggle for improved viewing preference
- Inline form validation and toast feedback for add/edit/delete/export actions

### 7) Optional Enhancements Implemented

- Local storage persistence for:
  - Transactions
  - Selected role
  - Theme preference (dark/light)
- Export functionality:
  - CSV export (filtered list)
  - JSON export (filtered list)

## Project Setup

```bash
npm install
npm run dev
```

App runs on Vite development server (typically [http://localhost:5173](http://localhost:5173)).

## Build for Production

```bash
npm run build
npm run preview
```

## Notes and Assumptions

- Uses static/mock frontend data only (no backend).
- Role behavior is simulated in the UI for demonstration purposes.
- Data is persisted in browser localStorage for demo convenience.
