# AuraTranslate - AI Language Translator
> Built with Flask + Groq API (LLaMA 3.3 70B)

## Features
- Translate between 80+ languages
- Auto-detect source language
- Auto-translate as you type
- Quick language pair shortcuts
- Token usage display
- Copy to clipboard

## Setup

### 1. Clone / Download
```bash
cd translator
```

### 2. Install dependencies
```bash
pip install -r requirements.txt
```

### 3. Set your Groq API Key
Copy `.env.example` to `.env` and add your key:
```bash
cp .env.example .env
```
Edit `.env`:
```
GROQ_API_KEY=your_actual_groq_api_key
```
Get your free API key at: https://console.groq.com

### 4. Run the app
```bash
python app.py
```

Open http://localhost:5000 in your browser.

## Project Structure
```
translator/
├── app.py              # Flask backend + Groq API calls
├── requirements.txt    # Python dependencies
├── .env                # API key (create from .env.example)
├── templates/
│   └── index.html      # Main UI template
└── static/
    ├── css/style.css   # Styling
    └── js/main.js      # Frontend logic
```

## API Endpoints
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Main translator UI |
| `/translate` | POST | Translate text |
| `/detect` | POST | Detect language |
