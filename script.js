// Select the HTML elements that JavaScript needs to update.
const form = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const filterInput = document.getElementById("filterType");
const transactionList = document.getElementById("transactionList");
const formMessage = document.getElementById("formMessage");

// Load saved transactions, or start with an empty array.
let transactions = JSON.parse(localStorage.getItem("financeTransactions")) || [];

// Use today's date as the default date in the form.
dateInput.value = new Date().toISOString().slice(0, 10);

function saveTransactions() {
  localStorage.setItem("financeTransactions", JSON.stringify(transactions));
}

function formatRupees(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(value);
}

function updateSummary() {
  const income = transactions
    .filter(item => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const expenses = transactions
    .filter(item => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  document.getElementById("totalIncome").textContent = formatRupees(income);
  document.getElementById("totalExpense").textContent = formatRupees(expenses);
  document.getElementById("balance").textContent = formatRupees(income - expenses);
}

function renderTransactions() {
  const selectedFilter = filterInput.value;
  const visibleTransactions = transactions.filter(item =>
    selectedFilter === "all" || item.type === selectedFilter
  );

  transactionList.innerHTML = "";

  if (visibleTransactions.length === 0) {
    transactionList.innerHTML = '<p class="empty-state">No matching transactions yet.</p>';
    return;
  }

  // Show newest dates first.
  visibleTransactions.sort((a, b) => b.date.localeCompare(a.date));

  visibleTransactions.forEach(item => {
    const row = document.createElement("div");
    row.className = "transaction-item";

    const details = document.createElement("div");
    const name = document.createElement("div");
    name.className = "transaction-name";
    name.textContent = item.description;

    const meta = document.createElement("div");
    meta.className = "transaction-meta";
    meta.textContent = `${item.category} • ${item.date}`;

    details.append(name, meta);

    const right = document.createElement("div");
    right.className = "transaction-right";

    const amount = document.createElement("span");
    amount.className = item.type === "income" ? "amount-income" : "amount-expense";
    amount.textContent = `${item.type === "income" ? "+" : "-"}${formatRupees(item.amount)}`;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.textContent = "Delete";
    deleteButton.type = "button";
    deleteButton.setAttribute("aria-label", `Delete ${item.description}`);
    deleteButton.addEventListener("click", () => deleteTransaction(item.id));

    right.append(amount, deleteButton);
    row.append(details, right);
    transactionList.appendChild(row);
  });
}

function addTransaction(event) {
  event.preventDefault();

  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);

  if (!description || !Number.isFinite(amount) || amount <= 0 || !dateInput.value) {
    formMessage.textContent = "Please enter a description, valid amount and date.";
    return;
  }

  const newTransaction = {
    id: Date.now(),
    description,
    amount,
    type: typeInput.value,
    category: categoryInput.value,
    date: dateInput.value
  };

  transactions.push(newTransaction);
  saveTransactions();
  updateSummary();
  renderTransactions();

  form.reset();
  dateInput.value = new Date().toISOString().slice(0, 10);
  formMessage.textContent = "Transaction added successfully!";
}

function deleteTransaction(id) {
  transactions = transactions.filter(item => item.id !== id);
  saveTransactions();
  updateSummary();
  renderTransactions();
}

form.addEventListener("submit", addTransaction);
filterInput.addEventListener("change", renderTransactions);

// Display saved data whenever the page opens.
updateSummary();
renderTransactions();
