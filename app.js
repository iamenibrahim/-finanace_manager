const STORAGE_KEY = "finance-manager-state-v1";
const transactionCategories = [
  "Paycheck",
  "Side income",
  "Housing",
  "Food",
  "Transportation",
  "Utilities",
  "Insurance",
  "Savings & debt",
  "Personal",
  "Entertainment",
  "Other",
];

const defaultBudgets = {
  Housing: 1500,
  Food: 500,
  Transportation: 250,
  Utilities: 220,
  Insurance: 180,
  "Savings & debt": 700,
  Personal: 300,
  Entertainment: 200,
  Other: 150,
};

const sampleTransactions = [
  {
    type: "income",
    category: "Paycheck",
    description: "Salary",
    amount: 4200,
    dateOffset: -70,
  },
  {
    type: "expense",
    category: "Housing",
    description: "Rent",
    amount: 1450,
    dateOffset: -66,
  },
  {
    type: "expense",
    category: "Food",
    description: "Groceries",
    amount: 375,
    dateOffset: -58,
  },
  {
    type: "income",
    category: "Paycheck",
    description: "Salary",
    amount: 4200,
    dateOffset: -38,
  },
  {
    type: "expense",
    category: "Transportation",
    description: "Transit and fuel",
    amount: 210,
    dateOffset: -35,
  },
  {
    type: "expense",
    category: "Entertainment",
    description: "Concert tickets",
    amount: 160,
    dateOffset: -28,
  },
  {
    type: "income",
    category: "Paycheck",
    description: "Salary",
    amount: 4200,
    dateOffset: -8,
  },
  {
    type: "expense",
    category: "Food",
    description: "Groceries and dining",
    amount: 430,
    dateOffset: -5,
  },
  {
    type: "expense",
    category: "Utilities",
    description: "Electric and internet",
    amount: 205,
    dateOffset: -2,
  },
];

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const monthFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
});

const elements = {
  transactionForm: document.querySelector("#transaction-form"),
  transactionList: document.querySelector("#transaction-list"),
  budgetForm: document.querySelector("#budget-form"),
  budgetList: document.querySelector("#budget-list"),
  categorySelect: document.querySelector("#category"),
  budgetCategorySelect: document.querySelector("#budget-category"),
  dateInput: document.querySelector("#date"),
  totalIncome: document.querySelector("#total-income"),
  totalExpenses: document.querySelector("#total-expenses"),
  netBalance: document.querySelector("#net-balance"),
  savingsRate: document.querySelector("#savings-rate"),
  healthScore: document.querySelector("#health-score"),
  heroNet: document.querySelector("#hero-net"),
  heroDetail: document.querySelector("#hero-detail"),
  categoryList: document.querySelector("#category-list"),
  clearDataButton: document.querySelector("#clear-data"),
  loadDemoButton: document.querySelector("#load-demo"),
  chart: document.querySelector("#cash-flow-chart"),
};

const chartContext = elements.chart.getContext("2d");
let state = loadState();

elements.dateInput.valueAsDate = new Date();
populateCategoryOptions();
bindEvents();
render();

function bindEvents() {
  elements.transactionForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(elements.transactionForm);
    const amount = Number.parseFloat(formData.get("amount"));
    const description = formData.get("description").trim();

    if (!description || !Number.isFinite(amount) || amount <= 0) {
      return;
    }

    state.transactions.push({
      id: getId(),
      type: formData.get("type"),
      category: formData.get("category"),
      description,
      amount,
      date: formData.get("date"),
    });

    elements.transactionForm.reset();
    elements.dateInput.valueAsDate = new Date();
    persistAndRender();
  });

  elements.budgetForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(elements.budgetForm);
    const category = formData.get("budget-category");
    const limit = Number.parseFloat(formData.get("budget-limit"));

    if (!category || !Number.isFinite(limit) || limit < 0) {
      return;
    }

    state.budgets[category] = limit;
    elements.budgetForm.reset();
    persistAndRender();
  });

  elements.transactionList.addEventListener("click", (event) => {
    const deleteButton = event.target.closest("[data-delete-id]");

    if (!deleteButton) {
      return;
    }

    state.transactions = state.transactions.filter(
      (transaction) => transaction.id !== deleteButton.dataset.deleteId,
    );
    persistAndRender();
  });

  elements.clearDataButton.addEventListener("click", () => {
    if (!state.transactions.length || !window.confirm("Clear all saved transactions?")) {
      return;
    }

    state.transactions = [];
    persistAndRender();
  });

  elements.loadDemoButton.addEventListener("click", () => {
    state.transactions = buildSampleTransactions();
    state.budgets = { ...defaultBudgets };
    persistAndRender();
  });

  window.addEventListener("resize", renderChart);
}

function loadState() {
  const savedState = localStorage.getItem(STORAGE_KEY);

  if (!savedState) {
    return {
      transactions: [],
      budgets: { ...defaultBudgets },
    };
  }

  try {
    const parsedState = JSON.parse(savedState);
    return {
      transactions: Array.isArray(parsedState.transactions) ? parsedState.transactions : [],
      budgets: {
        ...defaultBudgets,
        ...(parsedState.budgets ?? {}),
      },
    };
  } catch {
    return {
      transactions: [],
      budgets: { ...defaultBudgets },
    };
  }
}

function persistAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  render();
}

function render() {
  renderSummary();
  renderTransactions();
  renderBudgetProgress();
  renderTopCategories();
  renderChart();
}

function populateCategoryOptions() {
  const options = transactionCategories
    .map((category) => `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`)
    .join("");

  elements.categorySelect.innerHTML = options;
  elements.budgetCategorySelect.innerHTML = transactionCategories
    .filter((category) => category !== "Paycheck" && category !== "Side income")
    .map((category) => `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`)
    .join("");
}

function renderSummary() {
  const totals = calculateTotals(state.transactions);
  const currentMonthTotals = calculateTotals(getCurrentMonthTransactions());
  const savingsRate = totals.income > 0 ? (totals.balance / totals.income) * 100 : 0;
  const clampedSavingsRate = Math.max(savingsRate, 0);
  const healthScore = calculateHealthScore(totals, clampedSavingsRate);

  elements.totalIncome.textContent = formatCurrency(totals.income);
  elements.totalExpenses.textContent = formatCurrency(totals.expenses);
  elements.netBalance.textContent = formatCurrency(totals.balance);
  elements.savingsRate.textContent = `${clampedSavingsRate.toFixed(1)}%`;
  elements.healthScore.textContent = `${healthScore}/100`;
  elements.heroNet.textContent = formatCurrency(currentMonthTotals.balance);
  elements.heroDetail.textContent =
    currentMonthTotals.income > 0
      ? `${formatCurrency(currentMonthTotals.income)} in, ${formatCurrency(currentMonthTotals.expenses)} out`
      : "Add income and expenses to calculate your trend.";
}

function renderTransactions() {
  if (!state.transactions.length) {
    elements.transactionList.innerHTML =
      '<li class="empty-state">No transactions yet. Add income or expenses to begin.</li>';
    return;
  }

  elements.transactionList.innerHTML = [...state.transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .map((transaction) => {
      const isIncome = transaction.type === "income";
      const amountClass = isIncome ? "amount-income" : "amount-expense";
      const sign = isIncome ? "+" : "-";

      return `
        <li class="transaction-item">
          <div>
            <strong>${escapeHtml(transaction.description)}</strong>
            <span>${escapeHtml(transaction.category)} - ${formatDate(transaction.date)}</span>
          </div>
          <div class="transaction-actions">
            <strong class="${amountClass}">${sign}${formatCurrency(transaction.amount)}</strong>
            <button type="button" class="delete-button" data-delete-id="${escapeHtml(transaction.id)}" aria-label="Delete ${escapeHtml(transaction.description)}">Delete</button>
          </div>
        </li>
      `;
    })
    .join("");
}

function renderBudgetProgress() {
  const spendingByCategory = getSpendingByCategory();

  elements.budgetList.innerHTML = Object.entries(state.budgets)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([category, limit]) => {
      const spent = spendingByCategory[category] ?? 0;
      const percent = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
      const isOverBudget = spent > limit && limit > 0;

      return `
        <article class="budget-item">
          <div class="budget-row">
            <strong>${escapeHtml(category)}</strong>
            <span>${formatCurrency(spent)} / ${formatCurrency(limit)}</span>
          </div>
          <div class="progress-track" aria-label="${escapeHtml(category)} is ${isOverBudget ? "over" : "within"} budget">
            <span class="${isOverBudget ? "over" : ""}" style="width: ${percent}%"></span>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderTopCategories() {
  const categories = Object.entries(getSpendingByCategory())
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  if (!categories.length) {
    elements.categoryList.innerHTML =
      '<li class="empty-state">Expense categories will appear here.</li>';
    return;
  }

  const maxAmount = Math.max(...categories.map(([, amount]) => amount));
  elements.categoryList.innerHTML = categories
    .map(([category, amount]) => `
      <li class="category-item">
        <div class="category-row">
          <strong>${escapeHtml(category)}</strong>
          <span>${formatCurrency(amount)}</span>
        </div>
        <div class="progress-track" aria-hidden="true">
          <span style="width: ${(amount / maxAmount) * 100}%"></span>
        </div>
      </li>
    `)
    .join("");
}

function renderChart() {
  const ratio = window.devicePixelRatio || 1;
  const width = elements.chart.clientWidth;
  const height = elements.chart.clientHeight;

  elements.chart.width = width * ratio;
  elements.chart.height = height * ratio;
  chartContext.setTransform(ratio, 0, 0, ratio, 0, 0);
  chartContext.clearRect(0, 0, width, height);

  const monthlyTotals = getMonthlyTotals();

  if (!monthlyTotals.length) {
    drawEmptyChart(width, height);
    return;
  }

  const padding = 48;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;
  const maxValue = Math.max(
    1,
    ...monthlyTotals.flatMap((month) => [month.income, month.expenses]),
  );
  const groupWidth = chartWidth / monthlyTotals.length;
  const barWidth = Math.min(groupWidth * 0.28, 40);

  drawAxes(width, height, padding);

  monthlyTotals.forEach((month, index) => {
    const centerX = padding + groupWidth * index + groupWidth / 2;
    const baseY = height - padding;
    const incomeHeight = (month.income / maxValue) * chartHeight;
    const expenseHeight = (month.expenses / maxValue) * chartHeight;

    drawBar(centerX - barWidth - 5, baseY - incomeHeight, barWidth, incomeHeight, "#16845b");
    drawBar(centerX + 5, baseY - expenseHeight, barWidth, expenseHeight, "#c94747");

    chartContext.fillStyle = "#65728a";
    chartContext.font = "12px system-ui, sans-serif";
    chartContext.textAlign = "center";
    chartContext.fillText(month.label, centerX, height - 14);
  });

  drawLegend(width);
}

function buildSampleTransactions() {
  const today = new Date();

  return sampleTransactions.map((transaction) => {
    const date = new Date(today);
    date.setDate(today.getDate() + transaction.dateOffset);

    return {
      id: getId(),
      type: transaction.type,
      category: transaction.category,
      description: transaction.description,
      amount: transaction.amount,
      date: date.toISOString().slice(0, 10),
    };
  });
}

function getSpendingByCategory() {
  return state.transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((totals, transaction) => {
      totals[transaction.category] = (totals[transaction.category] ?? 0) + transaction.amount;
      return totals;
    }, {});
}

function getMonthlyTotals() {
  const months = state.transactions.reduce((totals, transaction) => {
    const monthKey = transaction.date.slice(0, 7);

    if (!totals[monthKey]) {
      totals[monthKey] = { income: 0, expenses: 0 };
    }

    if (transaction.type === "income") {
      totals[monthKey].income += transaction.amount;
    } else {
      totals[monthKey].expenses += transaction.amount;
    }

    return totals;
  }, {});

  return Object.entries(months)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([monthKey, values]) => ({
      ...values,
      label: monthFormatter.format(new Date(`${monthKey}-02T00:00:00`)),
    }));
}

function drawAxes(width, height, padding) {
  chartContext.strokeStyle = "#dbe3ef";
  chartContext.lineWidth = 1;
  chartContext.beginPath();
  chartContext.moveTo(padding, padding / 2);
  chartContext.lineTo(padding, height - padding);
  chartContext.lineTo(width - padding / 2, height - padding);
  chartContext.stroke();
}

function drawBar(x, y, width, height, color) {
  chartContext.fillStyle = color;
  chartContext.beginPath();

  if (typeof chartContext.roundRect === "function") {
    chartContext.roundRect(x, y, width, height, 7);
  } else {
    chartContext.rect(x, y, width, height);
  }

  chartContext.fill();
}

function drawLegend(width) {
  const items = [
    ["Income", "#16845b"],
    ["Expenses", "#c94747"],
  ];

  chartContext.font = "13px system-ui, sans-serif";
  chartContext.textAlign = "left";

  items.forEach(([label, color], index) => {
    const x = Math.max(58, width - 210 + index * 104);
    chartContext.fillStyle = color;
    chartContext.fillRect(x, 18, 12, 12);
    chartContext.fillStyle = "#4a5568";
    chartContext.fillText(label, x + 18, 29);
  });
}

function drawEmptyChart(width, height) {
  chartContext.fillStyle = "#65728a";
  chartContext.font = "16px system-ui, sans-serif";
  chartContext.textAlign = "center";
  chartContext.fillText("No transactions to chart yet", width / 2, height / 2);
}

function calculateTotals(transactions) {
  return transactions.reduce(
    (totals, transaction) => {
      if (transaction.type === "income") {
        totals.income += transaction.amount;
      } else {
        totals.expenses += transaction.amount;
      }

      totals.balance = totals.income - totals.expenses;
      return totals;
    },
    { income: 0, expenses: 0, balance: 0 },
  );
}

function calculateHealthScore(totals, savingsRate) {
  if (totals.income <= 0) {
    return 0;
  }

  const spendingRatio = totals.expenses / totals.income;
  const savingsScore = Math.min(savingsRate, 35) * 1.7;
  const spendingScore = Math.max(0, 40 - spendingRatio * 35);
  return Math.round(Math.min(100, savingsScore + spendingScore));
}

function formatCurrency(value) {
  return currencyFormatter.format(value);
}

function formatDate(dateValue) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${dateValue}T00:00:00`));
}

function getId() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
