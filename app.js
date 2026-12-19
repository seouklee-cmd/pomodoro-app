// ---------- 0. 오늘 집중 세션 통계 (LocalStorage 저장) ----------
const STATS_KEY = "pomodoro_stats_v1";
const sessionCountEl = document.getElementById("sessionCount");
const resetStatsBtn = document.getElementById("resetStatsBtn");

function getTodayString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function loadStats() {
  const today = getTodayString();
  const saved = JSON.parse(localStorage.getItem(STATS_KEY) || "null");
  if (!saved || saved.date !== today) {
    return { date: today, count: 0 };
  }
  return saved;
}

let stats = loadStats();

function saveStats() {
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
}

function renderStats() {
  sessionCountEl.textContent = stats.count;
}

resetStatsBtn.addEventListener("click", () => {
  if (confirm("오늘의 집중 세션 기록을 0회로 초기화할까요?")) {
    stats = { date: getTodayString(), count: 0 };
    saveStats();
    renderStats();
  }
});

renderStats();

// ---------- 1. 타이머 로직 ----------
const FOCUS_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

let currentMode = "focus"; // "focus" or "break"
let remainingSeconds = FOCUS_SECONDS;
let timerId = null;

const modeBadge = document.getElementById("modeBadge");
const timerDisplay = document.getElementById("timerDisplay");
const startPauseBtn = document.getElementById("startPauseBtn");
const breakBtn = document.getElementById("breakBtn");
const resetBtn = document.getElementById("resetBtn");

function formatTime(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function updateTimerUI() {
  timerDisplay.textContent = formatTime(remainingSeconds);
  modeBadge.textContent = currentMode === "focus" ? "집중 모드 (25분)" : "휴식 모드 (5분)";
  if (timerId !== null) {
    startPauseBtn.textContent = "일시정지";
  } else {
    startPauseBtn.textContent = currentMode === "focus" ? "25분 집중 시작" : "휴식 시작";
  }
}

function playBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    for (let i = 0; i < 3; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 880;
      gain.gain.value = 0.2;
      osc.connect(gain);
      gain.connect(ctx.destination);
      const start = ctx.currentTime + i * 0.35;
      osc.start(start);
      osc.stop(start + 0.2);
    }
  } catch (e) {
    console.log("오디오 재생 실패:", e);
  }
}

function startTimer() {
  if (timerId !== null) return;
  timerId = setInterval(() => {
    remainingSeconds--;
    updateTimerUI();
    if (remainingSeconds <= 0) {
      clearInterval(timerId);
      timerId = null;
      playBeep();

      if (currentMode === "focus") {
        stats = loadStats();
        stats.count += 1;
        saveStats();
        renderStats();
        alert(`25분 집중 시간이 끝났습니다! (오늘 총 ${stats.count}회 완료)\n5분간 휴식하세요.`);
      } else {
        alert("휴식 시간이 끝났습니다! 다시 집중해 볼까요?");
      }

      remainingSeconds = currentMode === "focus" ? BREAK_SECONDS : FOCUS_SECONDS;
      currentMode = currentMode === "focus" ? "break" : "focus";
      updateTimerUI();
    }
  }, 1000);
  updateTimerUI();
}

function pauseTimer() {
  clearInterval(timerId);
  timerId = null;
  updateTimerUI();
}

startPauseBtn.addEventListener("click", () => {
  if (timerId === null) startTimer();
  else pauseTimer();
});

breakBtn.addEventListener("click", () => {
  pauseTimer();
  currentMode = "break";
  remainingSeconds = BREAK_SECONDS;
  updateTimerUI();
});

resetBtn.addEventListener("click", () => {
  pauseTimer();
  currentMode = "focus";
  remainingSeconds = FOCUS_SECONDS;
  updateTimerUI();
});

updateTimerUI();

// ---------- 2. 할 일 메모 (LocalStorage 저장) ----------
const STORAGE_KEY = "pomodoro_todos_v1";
const todoInput = document.getElementById("todoInput");
const addBtn = document.getElementById("addBtn");
const todoList = document.getElementById("todoList");
const todoCount = document.getElementById("todoCount");

let todos = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function renderTodos() {
  todoList.innerHTML = "";
  const doneCount = todos.filter(t => t.done).length;
  todoCount.textContent = `${doneCount} / ${todos.length} 완료`;

  if (todos.length === 0) {
    todoList.innerHTML = `<li class="empty-msg">아직 등록된 할 일이 없습니다. 오늘의 핵심 업무를 추가해 보세요.</li>`;
    return;
  }

  todos.forEach(todo => {
    const li = document.createElement("li");
    li.className = "todo-item";

    const left = document.createElement("div");
    left.className = "todo-left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.done;
    checkbox.addEventListener("change", () => {
      todo.done = checkbox.checked;
      saveTodos();
      renderTodos();
    });

    const span = document.createElement("span");
    span.className = "todo-text" + (todo.done ? " done" : "");
    span.textContent = todo.text;

    left.appendChild(checkbox);
    left.appendChild(span);

    const delBtn = document.createElement("button");
    delBtn.className = "btn-delete";
    delBtn.textContent = "삭제";
    delBtn.addEventListener("click", () => {
      todos = todos.filter(t => t.id !== todo.id);
      saveTodos();
      renderTodos();
    });

    li.appendChild(left);
    li.appendChild(delBtn);
    todoList.appendChild(li);
  });
}

function addTodo() {
  const text = todoInput.value.trim();
  if (!text) return;
  todos.push({ id: Date.now(), text, done: false });
  todoInput.value = "";
  saveTodos();
  renderTodos();
  todoInput.focus();
}

addBtn.addEventListener("click", addTodo);
todoInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTodo();
});

renderTodos();
