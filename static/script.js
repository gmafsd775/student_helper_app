// ---- Tab Switching ----
function openTab(tabName) {
  let tabs = document.getElementsByClassName("tabcontent");
  for (let i = 0; i < tabs.length; i++) {
    tabs[i].style.display = "none";
  }
  document.getElementById(tabName).style.display = "block";
}
openTab('notes'); // Default

// ---- Notes ----
async function generateNotes() {
  const text = document.getElementById("notesInput").value;
  const res = await fetch("/notes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text })
  });
  const data = await res.json();
  document.getElementById("notesResult").innerText = data.notes || data.error;
}

// ---- Q/A ----
async function askQuestion() {
  const question = document.getElementById("qaInput").value;
  const res = await fetch("/qa", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question })
  });
  const data = await res.json();
  document.getElementById("qaResult").innerText = data.answer || data.error;
}

// ---- MCQs ----
let currentMCQs = [];
let score = 0;

async function generateMCQs() {
  const topic = document.getElementById("mcqTopic").value;
  const count = parseInt(document.getElementById("mcqCount").value);

  const res = await fetch("/mcq", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic, count })
  });
  const data = await res.json();
  currentMCQs = data.mcqs;

  let quizHtml = "";
  currentMCQs.forEach((q, idx) => {
    quizHtml += `<div class="mcq-card">
      <p><b>Q${idx + 1}: ${q.question}</b></p>
      ${q.options.map(opt =>
        `<label><input type="radio" name="q${idx}" value="${opt}"> ${opt}</label><br>`
      ).join("")}
      <p id="feedback${idx}" class="feedback"></p>
    </div>`;
  });

  quizHtml += `<button onclick="submitQuiz()">Submit Quiz</button>`;
  document.getElementById("mcqQuiz").innerHTML = quizHtml;
  document.getElementById("mcqScore").innerHTML = "";
}

function submitQuiz() {
  score = 0;
  currentMCQs.forEach((q, idx) => {
    const selected = document.querySelector(`input[name="q${idx}"]:checked`);
    const feedback = document.getElementById(`feedback${idx}`);
    if (selected) {
      if (selected.value === q.answer) {
        score++;
        feedback.innerHTML = "✅ Correct!";
        feedback.style.color = "green";
      } else {
        feedback.innerHTML = `❌ Wrong! Correct: ${q.answer}`;
        feedback.style.color = "red";
      }
    } else {
      feedback.innerHTML = "⚠️ Not answered!";
      feedback.style.color = "orange";
    }
  });
  document.getElementById("mcqScore").innerText =
    `You scored ${score} out of ${currentMCQs.length}`;
}

// ---- Chatbot ----
async function sendMessage() {
  const input = document.getElementById("chatInput");
  const message = input.value;
  if (!message) return;

  const chatWindow = document.getElementById("chatWindow");
  chatWindow.innerHTML += `<div class="msg user">You: ${message}</div>`;

  const res = await fetch("/chatbot", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message })
  });
  const data = await res.json();

  chatWindow.innerHTML += `<div class="msg bot">Bot: ${data.reply || data.error}</div>`;
  input.value = "";
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

// ---- Theme Toggle ----
function toggleTheme() {
  document.body.classList.toggle("dark");
}

// ---- Language Toggle ----
let currentLang = "en";
function toggleLanguage() {
  if (currentLang === "en") {
    document.querySelector("h1").innerText = "📘 اسٹوڈنٹ ہیلپر";
    document.querySelectorAll("h2")[0].innerText = "نوٹس خلاصہ کریں";
    document.querySelectorAll("h2")[1].innerText = "سوال پوچھیں";
    document.querySelectorAll("h2")[2].innerText = "ایم سی کیو تیار کریں";
    document.querySelectorAll("h2")[3].innerText = "اسٹوڈنٹ چیٹ بوٹ";
    currentLang = "ur";
  } else {
    location.reload(); // reset to English
  }
}
