from flask import Flask, render_template, request, jsonify
import os
from dotenv import load_dotenv
from groq import Groq

# Load environment variables from .env file
load_dotenv()

app = Flask(__name__)

# Initialize Groq client
client = Groq(api_key=os.environ.get("GROQ_API_KEY"))

LANGUAGES = [
    "Afrikaans", "Albanian", "Arabic", "Armenian", "Azerbaijani",
    "Basque", "Belarusian", "Bengali", "Bosnian", "Bulgarian",
    "Catalan", "Chinese (Simplified)", "Chinese (Traditional)", "Croatian", "Czech",
    "Danish", "Dutch", "English", "Esperanto", "Estonian",
    "Filipino", "Finnish", "French", "Galician", "Georgian",
    "German", "Greek", "Gujarati", "Haitian Creole", "Hebrew",
    "Hindi", "Hungarian", "Icelandic", "Indonesian", "Irish",
    "Italian", "Japanese", "Kannada", "Kazakh", "Korean",
    "Kurdish", "Kyrgyz", "Latin", "Latvian", "Lithuanian",
    "Macedonian", "Malay", "Malayalam", "Maltese", "Maori",
    "Marathi", "Mongolian", "Nepali", "Norwegian", "Pashto",
    "Persian", "Polish", "Portuguese", "Punjabi", "Romanian",
    "Russian", "Serbian", "Sinhala", "Slovak", "Slovenian",
    "Somali", "Spanish", "Swahili", "Swedish", "Tajik",
    "Tamil", "Telugu", "Thai", "Turkish", "Ukrainian",
    "Urdu", "Uzbek", "Vietnamese", "Welsh", "Xhosa",
    "Yiddish", "Yoruba", "Zulu"
]


@app.route("/")
def index():
    return render_template("index.html", languages=LANGUAGES)


@app.route("/translate", methods=["POST"])
def translate():
    data = request.get_json()
    text = data.get("text", "").strip()
    source_lang = data.get("source_lang", "Auto Detect")
    target_lang = data.get("target_lang", "Spanish")

    if not text:
        return jsonify({"error": "No text provided"}), 400

    if not target_lang:
        return jsonify({"error": "Target language is required"}), 400

    try:
        if source_lang == "Auto Detect":
            prompt = f"""Translate the following text to {target_lang}. 
Return ONLY the translated text, nothing else. No explanations, no labels.

Text: {text}"""
        else:
            prompt = f"""Translate the following text from {source_lang} to {target_lang}. 
Return ONLY the translated text, nothing else. No explanations, no labels.

Text: {text}"""

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": "You are a professional translator. Translate text accurately and naturally. Return ONLY the translated text with no additional commentary."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.3,
            max_tokens=2048,
        )

        translated_text = response.choices[0].message.content.strip()
        return jsonify({
            "translated_text": translated_text,
            "usage": {
                "prompt_tokens": response.usage.prompt_tokens,
                "completion_tokens": response.usage.completion_tokens,
            }
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/detect", methods=["POST"])
def detect_language():
    data = request.get_json()
    text = data.get("text", "").strip()

    if not text:
        return jsonify({"error": "No text provided"}), 400

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": "You are a language detection expert. Identify the language of the given text. Return ONLY the language name (e.g., 'English', 'Spanish', 'French'), nothing else."
                },
                {
                    "role": "user",
                    "content": f"What language is this text written in?\n\n{text}"
                }
            ],
            temperature=0.1,
            max_tokens=50,
        )

        detected = response.choices[0].message.content.strip()
        return jsonify({"detected_language": detected})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
