let loans = JSON.parse(localStorage.getItem("loans")) || [];

const loanForm = document.getElementById("loanForm");
const loanTableBody = document.getElementById("loanTableBody");
const searchInput = document.getElementById("searchInput");

function calculateEMI(principal, annualRate, months) {
  const monthlyRate = annualRate / 12 / 100;
  if (monthlyRate === 0) return principal / months;
  const emi =
    (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
    (Math.pow(1 + monthlyRate, months) - 1);
  return emi;
}

function saveLoans() {
  localStorage.setItem("loans", JSON.stringify(loans));
}

function renderStats() {
  document.getElementById("totalLoans").textContent = loans.length;
  const totalAmount = loans.reduce((sum, l) => sum + Number(l.amount), 0);
  document.getElementById("totalAmount").textContent = `₹${totalAmount.toLocaleString("en-IN")}`;
  document.getElementById("pendingLoans").textContent = loans.filter((l) => l.status === "Pending").length;
  document.getElementById("paidLoans").textContent = loans.filter((l) => l.status === "Paid").length;
}

function renderLoans() {
  const query = searchInput.value.toLowerCase();
  const filtered = loans.filter((l) => l.name.toLowerCase().includes(query));

  loanTableBody.innerHTML = filtered
    .map(
      (loan) => `
      <tr>
        <td>${loan.name}</td>
        <td>₹${Number(loan.amount).toLocaleString("en-IN")}</td>
        <td>${loan.rate}%</td>
        <td>${loan.months} mo</td>
        <td>₹${Number(loan.emi).toLocaleString("en-IN", { maximumFractionDigits: 0 })}</td>
        <td><span class="badge ${loan.status === "Paid" ? "paid" : "pending"}">${loan.status}</span></td>
        <td>
          <button class="btn-small btn-status" onclick="toggleStatus(${loan.id})">
            ${loan.status === "Paid" ? "Mark Pending" : "Mark Paid"}
          </button>
          <button class="btn-small btn-delete" onclick="deleteLoan(${loan.id})">Delete</button>
        </td>
      </tr>
    `
    )
    .join("");

  renderStats();
}

loanForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("borrowerName").value.trim();
  const amount = Number(document.getElementById("loanAmount").value);
  const rate = Number(document.getElementById("interestRate").value);
  const months = Number(document.getElementById("tenureMonths").value);
  const emi = calculateEMI(amount, rate, months);

  loans.unshift({
    id: Date.now(),
    name,
    amount,
    rate,
    months,
    emi,
    status: "Pending",
  });

  saveLoans();
  renderLoans();
  loanForm.reset();
});

function toggleStatus(id) {
  loans = loans.map((l) =>
    l.id === id ? { ...l, status: l.status === "Pending" ? "Paid" : "Pending" } : l
  );
  saveLoans();
  renderLoans();
}

function deleteLoan(id) {
  loans = loans.filter((l) => l.id !== id);
  saveLoans();
  renderLoans();
}

searchInput.addEventListener("input", renderLoans);

renderLoans();
