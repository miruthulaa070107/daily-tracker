// ---------- DATA MODELS ----------
let habits = [];        // { name, time, completed }
let expenses = [];      // { reason, amount }
let currentMood = "";

// DOM elements
const habitNameInput = document.getElementById('habitNameInput');
const habitTimeInput = document.getElementById('habitTimeInput');
const addHabitBtn = document.getElementById('addHabitBtn');
const habitListContainer = document.getElementById('habitListContainer');

const expenseReason = document.getElementById('expenseReason');
const expenseAmount = document.getElementById('expenseAmount');
const addExpenseBtn = document.getElementById('addExpenseBtn');
const expenseListContainer = document.getElementById('expenseListContainer');
const totalDisplay = document.getElementById('totalDisplay');

const moodButtons = document.querySelectorAll('.mood-btn');
const moodDisplay = document.getElementById('moodDisplay');
const aimpaniBox = document.getElementById('aimpaniBox');

// ---------- HELPER: Toast message ----------
function showToast(message, duration = 2000) {
  const toast = document.createElement('div');
  toast.className = 'toast-msg';
  toast.textContent = message;
  toast.style.position = 'fixed';
  toast.style.bottom = '20px';
  toast.style.left = '50%';
  toast.style.transform = 'translateX(-50%)';
  toast.style.backgroundColor = '#1e3a4d';
  toast.style.color = 'white';
  toast.style.padding = '8px 20px';
  toast.style.borderRadius = '40px';
  toast.style.fontSize = '0.85rem';
  toast.style.zIndex = '999';
  toast.style.pointerEvents = 'none';
  toast.style.animation = 'fadeUp 2s ease forwards';
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), duration);
}

// Inject keyframes for toast animation if not present
if (!document.querySelector('#toast-keyframes')) {
  const style = document.createElement('style');
  style.id = 'toast-keyframes';
  style.textContent = `
    @keyframes fadeUp {
      0% { opacity: 0; transform: translateX(-50%) translateY(10px); }
      15% { opacity: 1; transform: translateX(-50%) translateY(0); }
      85% { opacity: 1; transform: translateX(-50%) translateY(0); }
      100% { opacity: 0; transform: translateX(-50%) translateY(-10px); }
    }
  `;
  document.head.appendChild(style);
}

// ---------- LOCALSTORAGE ----------
function loadFromStorage() {
  const storedHabits = localStorage.getItem('aimpani_habits');
  if (storedHabits) habits = JSON.parse(storedHabits);
  const storedExpenses = localStorage.getItem('aimpani_expenses');
  if (storedExpenses) expenses = JSON.parse(storedExpenses);
  const storedMood = localStorage.getItem('aimpani_mood');
  if (storedMood) currentMood = storedMood;
}

function saveHabits() {
  localStorage.setItem('aimpani_habits', JSON.stringify(habits));
}

function saveExpenses() {
  localStorage.setItem('aimpani_expenses', JSON.stringify(expenses));
}

function saveMood() {
  localStorage.setItem('aimpani_mood', currentMood);
}

// ---------- HABITS RENDER & LOGIC ----------
function renderHabits() {
  if (!habitListContainer) return;
  if (habits.length === 0) {
    habitListContainer.innerHTML = '<li style="justify-content:center; opacity:0.6;">✨ add your first habit ✨</li>';
    return;
  }
  habitListContainer.innerHTML = '';
  habits.forEach((habit, idx) => {
    const li = document.createElement('li');
    li.className = 'habit-item';
    if (habit.completed) li.classList.add('completed-habit');
    
    const infoDiv = document.createElement('div');
    infoDiv.className = 'habit-info';
    infoDiv.innerHTML = `
      <span class="habit-name">${escapeHtml(habit.name)}</span>
      ${habit.time ? `<span class="habit-time">⏰ ${habit.time}</span>` : '<span class="habit-time">⏱️ no reminder</span>'}
    `;
    // toggle completion
    infoDiv.addEventListener('click', (e) => {
      e.stopPropagation();
      habits[idx].completed = !habits[idx].completed;
      saveHabits();
      renderHabits();
      showToast(habits[idx].completed ? `✅ Completed: ${habit.name}` : `↺ Reset: ${habit.name}`);
    });

    const delBtn = document.createElement('button');
    delBtn.textContent = '❌';
    delBtn.className = 'delete-item';
    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      habits.splice(idx, 1);
      saveHabits();
      renderHabits();
      showToast(`🗑️ Removed habit`);
    });

    li.appendChild(infoDiv);
    li.appendChild(delBtn);
    habitListContainer.appendChild(li);
  });
}

function addHabit() {
  let name = habitNameInput.value.trim();
  if (name === "") {
    showToast("❄️ Please enter a habit name");
    return;
  }
  const time = habitTimeInput.value;
  habits.push({
    name: name,
    time: time,
    completed: false
  });
  saveHabits();
  renderHabits();
  habitNameInput.value = '';
  habitTimeInput.value = '';
  habitNameInput.focus();
  showToast(`➕ Habit added: ${name}`);
}

// ---------- EXPENSES ----------
function updateTotal() {
  let total = 0;
  for (let exp of expenses) {
    total += Number(exp.amount);
  }
  totalDisplay.innerText = `Total: £${total.toFixed(2)}`;
}

function renderExpenses() {
  if (!expenseListContainer) return;
  if (expenses.length === 0) {
    expenseListContainer.innerHTML = '<li style="justify-content:center; opacity:0.6;">no expenses yet</li>';
    updateTotal();
    return;
  }
  expenseListContainer.innerHTML = '';
  expenses.forEach((exp, idx) => {
    const li = document.createElement('li');
    li.className = 'expense-item';
    li.innerHTML = `
      <div class="expense-detail">
        <span class="expense-reason">${escapeHtml(exp.reason)}</span>
        <span class="expense-amount">£${Number(exp.amount).toFixed(2)}</span>
      </div>
      <button class="delete-item" data-expidx="${idx}">❌</button>
    `;
    expenseListContainer.appendChild(li);
  });
  // attach delete events
  document.querySelectorAll('.expense-item .delete-item').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(btn.getAttribute('data-expidx'));
      if (!isNaN(idx)) {
        expenses.splice(idx, 1);
        saveExpenses();
        renderExpenses();
        updateTotal();
        showToast(`💸 Expense removed`);
      }
      e.stopPropagation();
    });
  });
  updateTotal();
}

function addExpense() {
  let reason = expenseReason.value.trim();
  let amountRaw = expenseAmount.value.trim();
  if (reason === "") {
    showToast("❄️ Please enter a reason");
    return;
  }
  if (amountRaw === "" || isNaN(parseFloat(amountRaw)) || parseFloat(amountRaw) <= 0) {
    showToast("❄️ Enter a valid amount (£)");
    return;
  }
  const amount = parseFloat(amountRaw);
  expenses.push({ reason: reason, amount: amount });
  saveExpenses();
  renderExpenses();
  expenseReason.value = '';
  expenseAmount.value = '';
  expenseReason.focus();
  showToast(`➕ Expense added: ${reason} £${amount.toFixed(2)}`);
}

// ---------- MOOD ----------
function updateMoodUI() {
  if (currentMood) {
    moodDisplay.innerText = `✨ current mood: ${currentMood} ✨`;
    moodButtons.forEach(btn => {
      const moodVal = btn.getAttribute('data-mood');
      if (moodVal === currentMood) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  } else {
    moodDisplay.innerText = `✨ no mood selected yet`;
    moodButtons.forEach(btn => btn.classList.remove('active'));
  }
}

function setMood(mood) {
  currentMood = mood;
  saveMood();
  updateMoodUI();
  showToast(`🎭 Mood set to ${mood}`);
}

// ---------- REMINDER CHECK (every 60 seconds) ----------
function startReminderChecker() {
  setInterval(() => {
    const now = new Date();
    const currentTime = now.getHours().toString().padStart(2,'0') + ":" + now.getMinutes().toString().padStart(2,'0');
    for (let habit of habits) {
      if (habit.time && habit.time === currentTime && !habit.completed) {
        showToast(`⏰ Reminder: Time to do "${habit.name}"`, 4000);
      }
    }
  }, 60000);
}

// ---------- AIMPAINI CORNER (creative spark) ----------
function setupAimpaniCorner() {
  if (aimpaniBox) {
    aimpaniBox.addEventListener('click', () => {
      const messages = [
        "❄️ Aimpani: The frozen core awakens!",
        "🎌 Navate & Mooramur protect this tracker.",
        "🧊 Crajava whispers: stay disciplined.",
        "⚔️ HDMaluspannegra — ice forged resolve.",
        "🌸 Creative Konjo flows within.",
        "✨ Cold original anime energy ✨",
        "📖 Your daily journey matters."
      ];
      const randomMsg = messages[Math.floor(Math.random() * messages.length)];
      showToast(randomMsg, 2000);
    });
  }
}

// ---------- ESCAPE HTML ----------
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>]/g, function(m) {
    if (m === '&') return '&amp;';
    if (m === '<') return '&lt;';
    if (m === '>') return '&gt;';
    return m;
  });
}

// ---------- INITIALIZE ----------
function init() {
  loadFromStorage();
  renderHabits();
  renderExpenses();
  updateMoodUI();
  startReminderChecker();
  setupAimpaniCorner();

  // Event listeners
  addHabitBtn.addEventListener('click', addHabit);
  habitNameInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') addHabit(); });
  addExpenseBtn.addEventListener('click', addExpense);
  expenseAmount.addEventListener('keypress', (e) => { if (e.key === 'Enter') addExpense(); });
  expenseReason.addEventListener('keypress', (e) => { if (e.key === 'Enter') addExpense(); });

  moodButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const moodVal = btn.getAttribute('data-mood');
      setMood(moodVal);
    });
  });
}

init();