from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import os
from openai import OpenAI

load_dotenv()

groq_api_key = os.getenv("GROQ_API_KEY")

if not groq_api_key:
    raise ValueError("GROQ_API_KEY not found in .env file")

app = Flask(__name__)
CORS(app)

# 👇 IMPORTANT: Change base_url to Groq
client = OpenAI(
    api_key=groq_api_key,
    base_url="https://api.groq.com/openai/v1"
)

print("✅ GROQ API CONNECTED")


# Chat history
chat_history = [
    {
        "role": "system",
        "content": "You are a compassionate emotional wellness AI for students. Provide supportive and safe advice."
    }
]


@app.route("/analyze", methods=["POST"])
def analyze():
    data = request.json
    user_message = data.get("message")

    if not user_message:
        return jsonify({"reply": "Please share how you're feeling."})

    chat_history.append({
        "role": "user",
        "content": user_message
    })

    try:
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",

            messages=chat_history,
            max_tokens=80,
            temperature=0.6

        )

        ai_reply = response.choices[0].message.content

        chat_history.append({
            "role": "assistant",
            "content": ai_reply
        })

        return jsonify({"reply": ai_reply})

    except Exception as e:
        print("🔥 GROQ ERROR:", e)
        return jsonify({
            "reply": "AI service temporarily unavailable. Please try again."
        })


@app.route("/reset", methods=["POST"])
def reset_chat():
    global chat_history
    chat_history = [
        {
            "role": "system",
            "content": "You are a compassionate emotional wellness AI for students."
        }
    ]
    return jsonify({"message": "Chat history cleared"})


if __name__ == "__main__":
    app.run(port=5000, debug=True)
