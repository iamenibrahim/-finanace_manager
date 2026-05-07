## Tech Stack

- HTML
- CSS
- JavaScript
- Browser localStorage
- Canvas API for chart rendering

## Architecture

The app is split into three main files:

- `index.html` defines the page structure, including the dashboard, forms, budget section, transaction list, and chart canvas.
- `styles.css` controls the layout, responsive design, dashboard cards, forms, buttons, progress bars, and visual styling.
- `app.js` controls the application logic, including state management, localStorage persistence, transaction handling, budget calculations, financial health calculations, and chart rendering.

## AI Tools Used

- Tool: ChatGPT
- How I used it: I used ChatGPT to brainstorm the project structure, organize budgeting features, debug JavaScript logic, improve the README, and prepare to explain the code.
- Prompts that worked well:
  - "Help me build a frontend-only personal finance tracker with localStorage."
  - "Help me explain this code line by line for an interview."
  - "Help me improve my README to document AI usage honestly."

## Key Design Decisions

I chose a frontend-only architecture because the challenge allowed a frontend-only solution with persistence, and localStorage was enough for saving user data in the browser without needing a backend or paid API.

I used a central state object so transactions, budgets, and profile income could be managed in one place. After the state changes, the app saves the data and re-renders the dashboard.

I included 50/30/20-style budget buckets because they make the app more useful than a basic transaction tracker. Users can compare spending across needs, wants, and savings/debt.

I used the Canvas API for the monthly cash flow chart so the chart is generated programmatically from user data instead of using a static image.

## Challenges & How I Solved Them

One challenge was keeping the dashboard synchronized after every user action. I solved this by creating a `persistAndRender()` function that saves the current state to localStorage and then calls the main render function.

Another challenge was categorizing expenses into needs, wants, and savings/debt. I solved this by defining default categories and using helper logic to map transactions to the right bucket.

AI helped me reason through structure and debugging, but I still had to test the app manually and understand how each function affected the user interface.

## What I'd Improve With More Time

- Add editing for existing transactions instead of only delete.
- Add filtering by date range or category.
- Add export/import for CSV data.
- Add more detailed chart options.
- Add validation messages for invalid form input.
