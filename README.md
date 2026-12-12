# SCAMSHIELD – Cyber Scam Awareness and Detection System

A mobile-responsive community-project prototype for college students.

## Features
- Rule-based suspicious message analysis with explanations
- Basic URL pattern inspection (does not open or fetch submitted URLs)
- Screenshot text extraction using Tesseract.js in the browser
- Internship offer warning-sign checker
- Awareness guides, quiz, Before You Click checklist
- Sample campus awareness alerts
- Emergency reporting guidance

## Requirements
- Python 3.9 or newer
- Internet connection for the optional screenshot OCR library and Google Fonts CDN
- A modern browser

## Run on Windows
1. Extract the ZIP file.
2. Open the extracted `SCAMSHIELD` folder.
3. Click the address bar in File Explorer, type `cmd`, and press Enter.
4. Run:

   ```bash
   py -m venv venv
   venv\Scripts\activate
   py -m pip install -r requirements.txt
   py app.py
   ```

5. Open `http://127.0.0.1:5000` in Chrome.

If `py` is not recognized, try `python` instead.

## Run on macOS / Linux
```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python app.py
```

Then open `http://127.0.0.1:5000`.

## Project structure
```text
SCAMSHIELD/
├── app.py
├── requirements.txt
├── README.md
├── data/
│   ├── rules.json
│   ├── awareness.json
│   ├── quiz.json
│   └── alerts.json
├── templates/
│   └── index.html
└── static/
    ├── style.css
    └── app.js
```

## Important limitations and privacy notes
- This is an educational prototype, not a certified security product.
- The message checker uses editable regular-expression rules; it is not an AI model and may miss scams or flag legitimate messages.
- A low score does not mean a message is safe.
- URL analysis is local pattern analysis only. The backend never visits submitted URLs and does not check live reputation databases.
- Screenshot OCR is performed in the browser using a third-party library loaded from a CDN. Avoid uploading screenshots containing private information; use redacted/demo samples.
- The app does not intentionally save submitted message text or screenshots. Flask's development server may still print request metadata in its terminal.
- Use official channels to verify messages and report incidents.

## 📸 Screenshots
### Awareness Zone
![Awareness Zone](Screenshots/Screenshot_2026-12-12_085753.png)
### Cyber Safety Quiz
![Cyber Quiz](Screenshots/Screenshot_2026-12-12_085742.png)
### URL Safety Scanner
![URL Scanner](Screenshots/Screenshot_2026-12-12_085812.png)
### Emergency Help Centre
![Emergency Help](Screenshots/Screenshot_2026-12-12_085713.png)


## Customizing detection rules
Edit `data/rules.json`. Each rule has:
- `title`: short warning name
- `detail`: explanation shown to the student
- `pattern`: regular expression
- `points`: demo risk points

The total is capped at 100. Thresholds are in `app.py`. Explain to reviewers that scores are heuristic indicators, not probabilities.
