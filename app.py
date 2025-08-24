import os
import json
import re
from flask import Flask, render_template, request, jsonify, session
from dotenv import load_dotenv
from openai import AzureOpenAI

# Load .env file
load_dotenv()

AZURE_OPENAI_ENDPOINT = os.getenv("AZURE_OPENAI_ENDPOINT")
AZURE_OPENAI_API_KEY = os.getenv("AZURE_OPENAI_API_KEY")
AZURE_OPENAI_DEPLOYMENT = os.getenv("AZURE_OPENAI_DEPLOYMENT")

# Initialize Azure client
client = AzureOpenAI(
    azure_endpoint=AZURE_OPENAI_ENDPOINT,
    api_key=AZURE_OPENAI_API_KEY,
    api_version="2024-02-01"
)

app = Flask(__name__)
app.secret_key = os.getenv("FLASK_SECRET_KEY", "supersecret")  # for session


@app.route("/")
def index():
    return render_template("index.html")


# ---------------- Notes Route ----------------
@app.route("/notes", methods=["POST"])
def notes():
    data = request.get_json()
    text = data.get("text", "")
    if not text:
        return jsonify({"error": "No text provided"}), 400

    prompt = f"Summarize these notes clearly:\n\n{text}"

    response = client.chat.completions.create(
        model=AZURE_OPENAI_DEPLOYMENT,
        messages=[
            {"role": "system", "content": "You are a helpful note summarizer."},
            {"role": "user", "content": prompt}
        ]
    )

    summary = response.choices[0].message.content.strip()
    return jsonify({"notes": summary})


# ---------------- Q/A Route ----------------
@app.route("/qa", methods=["POST"])
def qa():
    data = request.get_json()
    question = data.get("question", "")
    if not question:
        return jsonify({"error": "No question provided"}), 400

    response = client.chat.completions.create(
        model=AZURE_OPENAI_DEPLOYMENT,
        messages=[
            {"role": "system", "content": "You are a helpful teacher."},
            {"role": "user", "content": question}
        ]
    )

    answer = response.choices[0].message.content.strip()
    return jsonify({"answer": answer})


# ---------------- MCQ Route ----------------
@app.route("/mcq", methods=["POST"])
def mcq():
    data = request.get_json()
    topic = data.get("topic", "")
    count = data.get("count", 5)

    if not topic:
        return jsonify({"error": "No topic provided"}), 400

    prompt = f"""
    Generate {count} multiple choice questions on the topic: "{topic}".
    Return the result strictly in the following JSON format (valid JSON only, no explanations):

    [
      {{
        "question": "Question text?",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "answer": "Correct option text"
      }}
    ]
    """

    response = client.chat.completions.create(
        model=AZURE_OPENAI_DEPLOYMENT,
        messages=[
            {"role": "system", "content": "You are a quiz generator."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.5
    )

    mcqs_raw = response.choices[0].message.content.strip()

    try:
        # Extract JSON safely
        match = re.search(r"\[.*\]", mcqs_raw, re.S)
        if match:
            mcqs = json.loads(match.group(0))
        else:
            raise ValueError("No JSON found")
    except Exception as e:
        print("⚠️ MCQ Parsing Failed:", e)
        mcqs = [{
            "question": "Error generating MCQs",
            "options": ["-", "-", "-", "-"],
            "answer": "-"
        }]

    return jsonify({"mcqs": mcqs})


# ---------------- Chatbot Route ----------------
@app.route("/chatbot", methods=["POST"])
def chatbot():
    data = request.get_json()
    message = data.get("message", "")
    if not message:
        return jsonify({"error": "No message provided"}), 400

    # Initialize history in session
    if "chat_history" not in session:
        session["chat_history"] = [
            {"role": "system", "content": "You are a friendly teacher-like chatbot who helps students learn."}
        ]

    # Append user message
    history = session["chat_history"]
    history.append({"role": "user", "content": message})

    # Call Azure OpenAI
    response = client.chat.completions.create(
        model=AZURE_OPENAI_DEPLOYMENT,
        messages=history,
        temperature=0.7
    )

    reply = response.choices[0].message.content.strip()

    # Append assistant reply back to history
    history.append({"role": "assistant", "content": reply})
    session["chat_history"] = history  # save back to session

    return jsonify({"reply": reply})


if __name__ == "__main__":
    app.run(debug=True)
