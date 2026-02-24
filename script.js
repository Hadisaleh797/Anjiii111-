// Unified app script: goals, journal, images, affirmations, habits, daily habits, welcome modal
// No Firebase — app runs entirely on localStorage

// Stub login/logout (no-ops, app is always visible)
window.login = function() { console.warn('Login disabled'); };
window.logout = function() { console.warn('Logout disabled'); };

// LOAD / STATE
// Load goals and normalize to {text, completed}
let goals = JSON.parse(localStorage.getItem("goals")) || [];
goals = goals.map(g => {
  if (typeof g === 'string') return { text: g, completed: false };
  return { text: g.text || String(g), completed: !!g.completed };
});
let journal = localStorage.getItem("journal") || "";
let images = JSON.parse(localStorage.getItem("images")) || [];
let dailyHabits = JSON.parse(localStorage.getItem("dailyHabits")) || [];
let todayFocus = localStorage.getItem("todayFocus") || "";

// Load habits and normalize shape (support older object map or new array of {name,streak})
let _rawHabits = localStorage.getItem("habits");
let habits = [];
if (_rawHabits) {
  try {
    const parsed = JSON.parse(_rawHabits);
    if (Array.isArray(parsed)) {
      habits = parsed;
    } else if (parsed && typeof parsed === 'object') {
      // convert from { name: count } shape to array
      habits = Object.keys(parsed).map(key => ({ name: key, streak: parsed[key], lastDate: null }));
    }
  } catch (e) {
    habits = [];
  }
}
// ensure shape: {name, streak, lastDate}
habits = habits.map(h => ({ name: h.name || 'Habit', streak: Number(h.streak) || 0, lastDate: h.lastDate || null }));
if (!habits || habits.length === 0) {
  habits = [
    { name: "Gym", streak: 0, lastDate: null },
    { name: "Skincare", streak: 0, lastDate: null },
    { name: "Reading", streak: 0, lastDate: null },
    { name: "Drink Water", streak: 0, lastDate: null }
  ];
}

// Add requested pro habits to habits list if missing
const proHabits = ["Practice", "Meditation", "Breakfast", "Brush Teeth"];
proHabits.forEach(name => {
  if (!habits.find(h => h.name.toLowerCase() === name.toLowerCase())) {
    habits.push({ name, streak: 0, lastDate: null });
  }
});
// Convert any existing water-like habit to the upgraded Water object
const todayStr = new Date().toDateString();
habits = habits.map(h => {
  if (h.type === 'water') return h;
  if (h.name && h.name.toLowerCase().includes('water')) {
    return {
      name: 'Water',
      type: 'water',
      intake: Number(h.intake) || 0,
      goal: Number(h.goal) || 8,
      lastUpdated: h.lastUpdated || h.lastDate || todayStr
    };
  }
  return h;
});
// persist any additions or conversions
localStorage.setItem("habits", JSON.stringify(habits));

const affirmations = [
  "I am becoming the best version of myself.",
  "I deserve success and happiness.",
  "I glow differently when I believe in myself.",
  "Every day I am improving.",
  "I am confident, capable, and unstoppable."
];

// INITIALIZE
window.onload = function() {
  // Set date picker to today
  const dateInput = document.getElementById("journalDate");
  const today = new Date().toISOString().split('T')[0];
  if (dateInput) {
    dateInput.value = today;
    loadJournal(today);
    
    // Add event listener to load journal when date changes
    dateInput.addEventListener("change", function() {
      loadJournal(this.value);
    });
  }
  
  checkFirstVisit();
  renderGoals();
  renderImages();
  renderHabits();
  ensureDailyHabits();
  renderDailyHabits();
  
  // Initialize modal after a delay to ensure DOM is fully loaded
  setTimeout(() => {
    initModal();
  }, 150);
  
  // Add event listeners for journal input
  const journalInput = document.getElementById("journalInput");
  if (journalInput) {
    journalInput.addEventListener("input", function() {
      const wordCount = this.value.trim() ? this.value.trim().split(/\s+/).filter(Boolean).length : 0;
      document.getElementById("wordCount").textContent = wordCount + " words";
    });
  }
  
  // Add event listener for image upload
  const imageInput = document.getElementById("imageUpload");
  if (imageInput) {
    imageInput.addEventListener("change", function() {
      if (!this.files || !this.files[0]) return;
      const reader = new FileReader();
      reader.onload = function(e) {
        images.push(e.target.result);
        localStorage.setItem("images", JSON.stringify(images));
        renderImages();
      };
      reader.readAsDataURL(this.files[0]);
      this.value = null;
    });
  }
};

// Ensure required daily habits exist
function ensureDailyHabits() {
  const required = ["Practice", "Meditation", "Breakfast", "Brush Teeth"];
  let changed = false;
  required.forEach(name => {
    if (!dailyHabits.find(d => d.text && d.text.toLowerCase() === name.toLowerCase())) {
      dailyHabits.push({ text: name, completed: false });
      changed = true;
    }
  });
  if (changed) localStorage.setItem("dailyHabits", JSON.stringify(dailyHabits));
}

// -------------- GOALS --------------
function saveGoals() {
  localStorage.setItem("goals", JSON.stringify(goals));
}

function addGoal() {
  const input = document.getElementById("goalInput");
  if (!input || !input.value || !input.value.trim()) return;
  goals.push({ 
    text: input.value.trim(), 
    completed: false 
  });
  input.value = "";
  saveGoals();
  renderGoals();
}

function deleteGoal(index) {
  goals.splice(index, 1);
  saveGoals();
  renderGoals();
}

function renderGoals() {
  const list = document.getElementById("goalList");
  list.innerHTML = "";
  goals.forEach((goal, index) => {
    const li = document.createElement("li");
    li.className = "goal-item";
    const labelClass = goal.completed ? "goal-label goal-completed" : "goal-label";
    li.innerHTML = `<div class="goal-left"><input type="checkbox" class="goal-checkbox" aria-label="Toggle goal ${goal.text}" ${goal.completed ? "checked" : ""} onchange="toggleGoal(${index})"><label class="${labelClass}">${goal.text}</label></div><button class="delete-btn" onclick="deleteGoal(${index})">Delete</button>`;
    list.appendChild(li);
  });
  const completed = goals.filter(g => g.completed).length;
  const goalCountEl = document.getElementById("goalCount");
  if (goalCountEl) goalCountEl.textContent = `Completed ${completed} of ${goals.length} goals`;
}

function toggleGoal(index) {
  if (typeof goals[index] === 'undefined') return;
  goals[index].completed = !goals[index].completed;
  saveGoals();
  renderGoals();
}

// -------------- JOURNAL --------------
function loadJournal(date) {
  const saved = localStorage.getItem("journal_" + date);
  if (saved) {
    const entry = JSON.parse(saved);
    document.getElementById("journalInput").value = entry.text || "";
    document.getElementById("customMood").value = entry.mood || "";
    selectedMood = entry.mood || null;
    
    // Update mood button active state
    document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
  } else {
    // Clear fields for new date
    document.getElementById("journalInput").value = "";
    document.getElementById("customMood").value = "";
    selectedMood = null;
    document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
  }
  
  // Update word count
  const text = document.getElementById("journalInput").value;
  const wordCount = text.trim() ? text.trim().split(/\s+/).filter(Boolean).length : 0;
  document.getElementById("wordCount").textContent = wordCount + " words";
}

function saveJournal(btn) {
  const text = document.getElementById("journalInput").value;
  const moodText = document.getElementById("customMood").value || selectedMood || "not specified";
  const dateInput = document.getElementById("journalDate");
  const date = dateInput ? dateInput.value : new Date().toISOString().split('T')[0];
  
  const journalEntry = {
    date: date,
    text: text,
    mood: moodText,
    timestamp: new Date().getTime()
  };
  
  localStorage.setItem("journal_" + date, JSON.stringify(journalEntry));
  
  // Show success message
  btn.textContent = "Saved ❤️";
  
  // Keep data visible, just show feedback
  setTimeout(() => {
    btn.textContent = "Save Entry";
  }, 1500);
}
// -------------- IMAGES --------------
function renderImages() {
  const gallery = document.getElementById("imageGallery");
  gallery.innerHTML = "";
  images.forEach((src, index) => {
    const img = document.createElement("img");
    img.src = src;
    img.alt = "vision";
    const del = document.createElement("button");
    del.textContent = "X";
    del.className = "delete-btn";
    del.onclick = () => deleteImage(index);
    gallery.appendChild(img);
    gallery.appendChild(del);
  });
}

function deleteImage(index) {
  images.splice(index, 1);
  localStorage.setItem("images", JSON.stringify(images));
  renderImages();
}



// -------------- AFFIRMATIONS --------------
function generateAffirmation() {
  const text = document.getElementById("affirmationText");
  if (!text) return;
  text.style.opacity = 0;
  setTimeout(() => {
    const random = affirmations[Math.floor(Math.random() * affirmations.length)];
    text.textContent = random;
    text.style.opacity = 1;
  }, 300);
}

// -------------- MOOD TRACKING --------------
let selectedMood = null;

function selectMood(mood, button) {
  selectedMood = mood;
  // Remove active class from all mood buttons
  document.querySelectorAll('.mood-btn').forEach(btn => btn.classList.remove('active'));
  // Add active class to clicked button
  button.classList.add('active');
  localStorage.setItem("selectedMood", mood);
}

function setCustomMood() {
  const customMoodInput = document.getElementById("customMood");
  if (customMoodInput && customMoodInput.value.trim()) {
    selectedMood = customMoodInput.value.trim();
    localStorage.setItem("selectedMood", selectedMood);
  }
}

// -------------- HABITS --------------
function saveHabits() {
  localStorage.setItem("habits", JSON.stringify(habits));
}

// Water-specific: reset intake when day changes
function checkWaterReset(habit) {
  if (!habit || habit.type !== 'water') return false;
  const today = new Date().toDateString();
  if (habit.lastUpdated !== today) {
    habit.intake = 0;
    habit.lastUpdated = today;
    saveHabits();
    return true;
  }
  return false;
}

// mark a habit as done for today with proper streak logic
function markHabitDone(index) {
  const habit = habits[index];
  if (!habit) return;
  const today = new Date().toDateString();
  const yesterday = new Date(Date.now() - 86400000).toDateString();

  if (habit.lastDate === today) {
    // already marked today
    return;
  }

  // Always increment the streak when marking done (unless already done today).
  // This avoids resetting on missed days and matches expected behavior.
  habit.streak = Number(habit.streak || 0) + 1;
  habit.lastDate = today;
  saveHabits();
  renderHabits();
}

// compatibility wrapper
function incrementHabit(index) { markHabitDone(index); }

function renderHabits() {
  const container = document.getElementById("habits");
  if (!container) return;
  container.innerHTML = "";
  const today = new Date().toDateString();

  habits.forEach((habit, index) => {
    const div = document.createElement("div");
    div.className = "habit";
    const doneToday = habit.lastDate === today;
    if (habit.type === 'water') {
      checkWaterReset(habit);
      const intake = Number(habit.intake || 0);
      const goal = Number(habit.goal || 8);
      const pct = Math.min(100, Math.round((intake / goal) * 100));
      div.innerHTML = `\n      <div class="habit-name">💧 ${habit.name}</div>\n      <div class="habit-count">${intake} / ${goal} cups</div>\n      <div class="water-bar">\n        <div class="water-fill" style="width: ${pct}%"></div>\n      </div>\n      <button class="habit-button" onclick="addWater(${index})" aria-label="Add one cup to ${habit.name}" ${intake >= goal ? 'disabled' : ''}>+1</button>\n    `;
    } else {
      div.innerHTML = `\n      <div class="habit-name">🔥 ${habit.name}</div>\n      <div class="habit-count">${habit.streak} ${habit.streak === 1 ? 'day' : 'days'}</div>\n      <div class="habit-meta">${habit.lastDate ? `Last: ${habit.lastDate}` : 'Not done yet'}</div>\n      <button class="habit-button" onclick="markHabitDone(${index})" aria-label="Mark ${habit.name} done">${doneToday ? '✔ Done' : 'Mark Done'}</button>\n      <button class="undo-button" onclick="undoHabit(${index})" aria-label="Undo ${habit.name}" ${doneToday ? '' : 'disabled'}>Undo</button>\n    `;
    }
    container.appendChild(div);
  });
}

  // Increase water intake by 1 (up to goal)
  function addWater(index) {
    const habit = habits[index];
    if (!habit || habit.type !== 'water') return;
    const goal = Number(habit.goal || 8);
    habit.intake = Math.min(goal, Number(habit.intake || 0) + 1);
    habit.lastUpdated = new Date().toDateString();
    saveHabits();
    renderHabits();
  }

// Undo today's mark for a habit (if marked today)
function undoHabit(index) {
  const habit = habits[index];
  if (!habit) return;
  const today = new Date().toDateString();
  if (habit.lastDate !== today) return; // nothing to undo
  habit.streak = Math.max(0, Number(habit.streak || 0) - 1);
  habit.lastDate = null;
  saveHabits();
  renderHabits();
}

// -------------- DAILY HABITS --------------
function renderDailyHabits() {
  const list = document.getElementById("dailyHabitsList");
  if (!list) return;
  list.innerHTML = "";
  dailyHabits.forEach((item, index) => {
    const li = document.createElement("li");
    li.className = `daily-habit-item ${item.completed ? 'completed' : ''}`;
    li.innerHTML = `\n      <input type="checkbox" ${item.completed ? 'checked' : ''} onchange="toggleDailyHabit(${index})">\n      <span>${item.text}</span>\n      <button class="delete-btn" onclick="deleteDailyHabit(${index})">✕</button>\n    `;
    list.appendChild(li);
  });
}

function addDailyHabit() {
  const input = document.getElementById("dailyHabitInput");
  if (!input || !input.value.trim()) return;
  dailyHabits.push({ text: input.value.trim(), completed: false });
  localStorage.setItem("dailyHabits", JSON.stringify(dailyHabits));
  input.value = "";
  renderDailyHabits();
}

function toggleDailyHabit(index) {
  dailyHabits[index].completed = !dailyHabits[index].completed;
  localStorage.setItem("dailyHabits", JSON.stringify(dailyHabits));
  renderDailyHabits();
}

function deleteDailyHabit(index) {
  dailyHabits.splice(index, 1);
  localStorage.setItem("dailyHabits", JSON.stringify(dailyHabits));
  renderDailyHabits();
}

// -------------- WELCOME / DAILY RESET --------------
function checkFirstVisit() {
  const today = new Date().toDateString();
  const lastVisit = localStorage.getItem("lastVisit");
  if (lastVisit !== today) {
    localStorage.setItem("lastVisit", today);
    dailyHabits = [];
    localStorage.setItem("dailyHabits", JSON.stringify(dailyHabits));
  }
}

function initModal() {
  const modal = document.getElementById("welcomeModal");
  if (modal) {
    const today = new Date().toDateString();
    const lastFocusDate = localStorage.getItem("lastFocusDate");
    
    if (lastFocusDate !== today) {
      showWelcomeModal();
    } else {
      closeWelcomeModal();
    }
  }
}

function showWelcomeModal() {
  const modal = document.getElementById("welcomeModal");
  if (!modal) return;
  modal.classList.remove("hidden");
  modal.classList.add("show");
  modal.style.display = "flex";
  const input = document.getElementById("todayFocus");
  if (input) input.value = "";
}

function closeWelcomeModal() {
  const modal = document.getElementById("welcomeModal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.classList.remove("show");
  modal.style.display = "none";
}

function setTodayFocus() {
  const input = document.getElementById("todayFocus");
  if (!input) return;
  const focus = input.value.trim();
  
  const today = new Date().toDateString();
  localStorage.setItem("lastFocusDate", today);
  
  if (focus) {
    todayFocus = focus;
    localStorage.setItem("todayFocus", focus);
  }
  closeWelcomeModal();
  renderDailyHabits();
}

// click outside modal to close
window.addEventListener('click', function(event) {
  const modal = document.getElementById('welcomeModal');
  if (modal && event.target === modal) closeWelcomeModal();
});

// Register service worker if supported
if ("serviceWorker" in navigator) { 
  const canRegisterSW = (location.protocol === 'https:' || location.protocol === 'http:' || location.hostname === 'localhost');
  if (canRegisterSW) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js")
        .then(() => console.log("Service Worker Registered"))
        .catch(err => console.log("SW failed:", err));
    });
  }
}