// ---- Chatbot Floating Icon + Popup ----
const chatbotIcon = document.getElementById("chatbotIcon");
const chatbotPopup = document.getElementById("chatbotPopup");
const chatWindow = document.getElementById("chatWindow");
const chatInput = document.getElementById("chatInput");

chatbotIcon.addEventListener("click", () => {
  chatbotPopup.style.display = "flex";
});

function closeChatbot() {
  chatbotPopup.style.display = "none";
}

// ---- Send Message ----
async function sendMessage() {
  const userText = chatInput.value.trim();
  if (userText === "") return;

  // Show user message
  addMessage(userText, "user");
  chatInput.value = "";

  // Show typing indicator
  addTypingIndicator();

  try {
    // Call Flask backend
    const response = await fetch("/chatbot", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message: userText }),
    });

    const data = await response.json();

    removeTypingIndicator();

    if (data.reply) {
      addMessage(data.reply, "bot");
    } else if (data.error) {
      addMessage("⚠️ Error: " + data.error, "bot");
    } else {
      addMessage("⚠️ No reply from server.", "bot");
    }
  } catch (err) {
    removeTypingIndicator();
    addMessage("⚠️ Connection error. Please try again.", "bot");
    console.error("Chatbot error:", err);
  }
}

// ---- Add Message to Chat ----
function addMessage(text, sender) {
  const messageDiv = document.createElement("div");
  messageDiv.classList.add("message", sender);
  messageDiv.innerText = text;
  chatWindow.appendChild(messageDiv);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

// ---- Typing Animation ----
function addTypingIndicator() {
  const typingDiv = document.createElement("div");
  typingDiv.classList.add("message", "bot", "typing");
  typingDiv.innerHTML = "🤖 typing...";
  typingDiv.id = "typingIndicator";
  chatWindow.appendChild(typingDiv);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

function removeTypingIndicator() {
  const typingDiv = document.getElementById("typingIndicator");
  if (typingDiv) typingDiv.remove();
}
