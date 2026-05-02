# Finance Manager

A frontend-only personal finance management application for tracking income,
expenses, budget categories, and financial health over time.

## Features

- Add income and expense transactions with category, amount, description, and date.
- View total income, total expenses, net balance, savings rate, and a simple health score.
- Compare spending against monthly budget limits inspired by common budgeting categories.
- See top spending categories and a monthly cash flow bar chart.
- Persist data in `localStorage`; no account, backend, or paid external API is required.
- Load demo data to explore the dashboard quickly.

## Run locally

Open `index.html` in a browser, or serve the folder with any static file server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.
