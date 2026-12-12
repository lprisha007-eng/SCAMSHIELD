from flask import Flask, render_template, request, jsonify
from pathlib import Path
import json
import re
from urllib.parse import urlparse

app = Flask(__name__)
BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"

def load_json(filename):
    with open(DATA_DIR / filename, "r", encoding="utf-8") as f:
        return json.load(f)

RULES = load_json("rules.json")

def analyse_text(text):
    """Transparent demo rule engine. It does not prove whether a message is genuine."""
    if not isinstance(text, str) or not text.strip():
        return {"risk": "Not analysed", "score": 0, "findings": [], "summary": "Enter a message first."}

    clean = text[:5000]
    findings = []
    score = 0

    for rule in RULES["text_rules"]:
        if re.search(rule["pattern"], clean, re.IGNORECASE):
            findings.append({"title": rule["title"], "detail": rule["detail"], "points": rule["points"]})
            score += rule["points"]

    score = min(score, 100)
    if score >= 60:
        risk = "High Risk"
        summary = "Several strong warning signs were found. Do not pay, click, or share sensitive details until you independently verify the sender."
    elif score >= 25:
        risk = "Suspicious"
        summary = "Some warning signs were found. Verify through an official channel before taking action."
    else:
        risk = "Low indicators found"
        summary = "Few known warning signs matched. This is not proof that the message is safe; verify unexpected requests independently."

    if not findings:
        findings.append({
            "title": "No configured warning pattern matched",
            "detail": "The checker cannot detect every scam, impersonation, or newly invented trick.",
            "points": 0
        })

    return {"risk": risk, "score": score, "findings": findings, "summary": summary}

def analyse_url(raw_url):
    if not isinstance(raw_url, str) or not raw_url.strip():
        return {"risk": "Not analysed", "score": 0, "findings": [], "summary": "Enter a URL first."}

    candidate = raw_url.strip()
    if len(candidate) > 2048:
        return {"risk": "Invalid input", "score": 0, "findings": [], "summary": "URL is too long."}

    # Parse only. Never fetch or open the submitted URL.
    parsed = urlparse(candidate if "://" in candidate else "https://" + candidate)
    host = (parsed.hostname or "").lower()
    findings = []
    score = 0

    if not host or "." not in host:
        findings.append({"title": "URL format looks unusual", "detail": "A normal public website address usually has a recognizable hostname.", "points": 25})
        score += 25
    if parsed.scheme.lower() not in ("http", "https"):
        findings.append({"title": "Unusual URL scheme", "detail": "The address does not use the usual HTTP or HTTPS web scheme.", "points": 30})
        score += 30
    if "@" in candidate:
        findings.append({"title": "Contains an @ symbol", "detail": "An @ symbol in a URL can make the actual destination confusing.", "points": 25})
        score += 25
    if re.search(r"https?://\d{1,3}(?:\.\d{1,3}){3}", candidate, re.I):
        findings.append({"title": "Uses an IP address as the host", "detail": "A raw IP address instead of a recognizable domain deserves extra verification.", "points": 20})
        score += 20
    if host.count("-") >= 2:
        findings.append({"title": "Several hyphens in the domain", "detail": "Lookalike domains sometimes use extra words or hyphens. Check the spelling carefully.", "points": 15})
        score += 15
    if len(host) > 45:
        findings.append({"title": "Unusually long hostname", "detail": "Long hostnames can make impersonation harder to notice.", "points": 10})
        score += 10
    if host.endswith((".zip", ".mov")):
        findings.append({"title": "File-associated top-level domain", "detail": "Treat unexpected links carefully and verify the sender and destination.", "points": 10})
        score += 10
    if not candidate.lower().startswith("https://"):
        findings.append({"title": "HTTPS not explicitly supplied", "detail": "A secure connection alone does not prove a website is legitimate.", "points": 5})
        score += 5

    score = min(score, 100)
    if score >= 50:
        risk = "High Risk"
        summary = "The URL has multiple warning signs. Do not open it. Verify the destination using a trusted official source."
    elif score >= 20:
        risk = "Suspicious"
        summary = "Check the exact domain carefully and verify it independently before visiting."
    else:
        risk = "Low indicators found"
        summary = "Few basic URL warning signs matched. This is not a reputation check and does not certify the site as safe."

    if not findings:
        findings.append({"title": "No basic URL warning pattern matched", "detail": "This checker does not query threat-intelligence databases or visit the website.", "points": 0})

    return {"risk": risk, "score": score, "findings": findings, "summary": summary, "hostname": host}

@app.route("/")
def home():
    return render_template("index.html")

@app.post("/api/analyse")
def api_analyse():
    data = request.get_json(silent=True) or {}
    return jsonify(analyse_text(data.get("text", "")))

@app.post("/api/url")
def api_url():
    data = request.get_json(silent=True) or {}
    return jsonify(analyse_url(data.get("url", "")))

@app.get("/api/content")
def api_content():
    return jsonify({
        "awareness": load_json("awareness.json"),
        "quiz": load_json("quiz.json"),
        "alerts": load_json("alerts.json")
    })

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
