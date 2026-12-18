"""
HealthMate AI – Dual-Provider AI Health Analysis & Chat Service Layer
Supports:
  - Option A: Google Gemini API (google-generativeai)
  - Option B: Anthropic Claude Sonnet API (anthropic)

Provider selection is controlled via environment variables in .env:
  - AI_PROVIDER=auto|gemini|claude
  - GEMINI_API_KEY=...
  - ANTHROPIC_API_KEY=...

Security & Clinical Safety:
  - API keys are read ONLY from server environment variables (never exposed to frontend).
  - Real API errors (invalid key, quota limits, network failures) are surfaced cleanly via
    AIServiceError rather than silently returning fake AI-generated results.
  - Demo Mode is used ONLY when no API key is configured, and is explicitly labeled DEMO MODE.
  - Strict non-diagnostic & non-prescriptive guardrails are enforced in every prompt.
"""

import os
import json
import urllib.request
import urllib.error
from datetime import datetime, timezone

# ── Load .env if python-dotenv is available ───────────────────────────────
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

# ── Optional SDK imports ──────────────────────────────────────────────────
try:
    import google.generativeai as genai
    _GENAI_AVAILABLE = True
except ImportError:
    genai = None
    _GENAI_AVAILABLE = False

try:
    import anthropic
    _ANTHROPIC_AVAILABLE = True
except ImportError:
    anthropic = None
    _ANTHROPIC_AVAILABLE = False

GEMINI_MODEL = os.environ.get("GEMINI_MODEL", "gemini-3.5-flash-lite")
CLAUDE_MODEL = os.environ.get("CLAUDE_MODEL", "claude-3-5-sonnet-latest")

_PLACEHOLDER_VALUES = {
    "",
    "your_gemini_api_key_here",
    "your_anthropic_api_key_here",
    "your-api-key-here",
}


class AIServiceError(RuntimeError):
    """Raised when a configured AI provider fails (invalid key, quota, network, etc.)."""
    def __init__(self, message: str, provider: str = "unknown", status_code: int = 502):
        super().__init__(message)
        self.provider = provider
        self.status_code = status_code


def _clean_key(var_name: str) -> str:
    val = (os.environ.get(var_name) or "").strip()
    return "" if val.lower() in _PLACEHOLDER_VALUES else val


def is_gemini_configured() -> bool:
    """Returns True if a real GEMINI_API_KEY is set (uses SDK if available, else official Gemini REST API)."""
    return bool(_clean_key("GEMINI_API_KEY"))


def is_claude_configured() -> bool:
    """Returns True if a real ANTHROPIC_API_KEY is set and anthropic is installed."""
    return bool(_clean_key("ANTHROPIC_API_KEY")) and _ANTHROPIC_AVAILABLE


def get_active_provider() -> str:
    """
    Determines which AI provider to use based on AI_PROVIDER env var and configured keys.
    Returns: 'gemini', 'claude', or 'demo'.
    """
    pref = (os.environ.get("AI_PROVIDER") or "auto").strip().lower()
    if pref == "gemini":
        if is_gemini_configured():
            return "gemini"
        if _clean_key("GEMINI_API_KEY") and not _GENAI_AVAILABLE:
            return "gemini_missing_sdk"
        return "demo"
    if pref == "claude":
        if is_claude_configured():
            return "claude"
        if _clean_key("ANTHROPIC_API_KEY") and not _ANTHROPIC_AVAILABLE:
            return "claude_missing_sdk"
        return "demo"

    # auto mode: prefer whichever is configured and available
    if is_gemini_configured():
        return "gemini"
    if is_claude_configured():
        return "claude"
    if _clean_key("GEMINI_API_KEY") and not _GENAI_AVAILABLE:
        return "gemini_missing_sdk"
    if _clean_key("ANTHROPIC_API_KEY") and not _ANTHROPIC_AVAILABLE:
        return "claude_missing_sdk"
    return "demo"


def get_ai_provider_status() -> dict:
    """Returns safe status metadata without ever exposing API keys."""
    provider = get_active_provider()
    has_gemini_key = bool(_clean_key("GEMINI_API_KEY"))
    has_claude_key = bool(_clean_key("ANTHROPIC_API_KEY"))

    if provider == "gemini":
        msg = f"Google Gemini API ready ({GEMINI_MODEL})"
        demo_mode = False
    elif provider == "claude":
        msg = f"Anthropic Claude Sonnet API ready ({CLAUDE_MODEL})"
        demo_mode = False
    elif provider == "gemini_missing_sdk":
        msg = "GEMINI_API_KEY is set, but 'google-generativeai' package is not installed."
        demo_mode = True
    elif provider == "claude_missing_sdk":
        msg = "ANTHROPIC_API_KEY is set, but 'anthropic' package is not installed."
        demo_mode = True
    else:
        msg = "DEMO MODE – No GEMINI_API_KEY or ANTHROPIC_API_KEY configured in .env."
        demo_mode = True

    return {
        "provider": provider,
        "demo_mode": demo_mode,
        "gemini_configured": is_gemini_configured(),
        "claude_configured": is_claude_configured(),
        "has_gemini_key": has_gemini_key,
        "has_claude_key": has_claude_key,
        "active_model": GEMINI_MODEL if provider == "gemini" else (CLAUDE_MODEL if provider == "claude" else "DEMO MODE"),
        "message": msg,
    }


# ── Safety boundaries (injected into every system prompt) ─────────────────
SAFETY_RULES = """
CRITICAL SAFETY RULES (you must follow these without exception):
1. Never diagnose any medical condition or disease.
2. Never prescribe, recommend, or suggest any medication, supplement dose, or clinical treatment.
3. Never claim to predict future health outcomes or disease risk from lifestyle data.
4. Never invent or fabricate medical facts, clinical thresholds, or research citations.
5. Never replace a qualified doctor's advice — always encourage professional consultation.
6. If the data indicates potentially urgent symptoms (e.g. chest pain, breathing difficulty, severe stress),
   recommend seeking immediate professional medical care.
7. All suggestions must be framed as general wellness lifestyle tips, not clinical instructions.
8. Clearly explain that AI suggestions are for general health awareness and do not replace a doctor.
"""

SYSTEM_PROMPT = f"""You are HealthMate AI Wellness Assistant — a supportive, evidence-informed general wellness advisor.
You analyse a patient's self-reported lifestyle data (age, sex, primary concern, sleep, hydration, activity, nutrition, mood, stress)
and produce a personalised, structured wellness report.

{SAFETY_RULES}

Your tone is warm, encouraging, and clear. Use plain language. Avoid medical jargon.
You must return ONLY valid JSON — no markdown, no code fences, no prose outside the JSON object.

Return exactly this JSON structure:
{{
  "wellness_score": <integer 0-100 reflecting overall lifestyle alignment>,
  "score_grade": "<Excellent|Good|Fair|Needs Attention>",
  "score_title": "<short 5-7 word title for the score>",
  "submitted_summary": "<2-3 sentence summary of the patient's submitted profile and lifestyle metrics>",
  "wellness_overview": "<2-3 sentence general wellness summary, clearly noting this is general awareness and not a diagnosis>",

  "sleep_analysis": {{
    "status": "<Optimal|Good|Fair|Needs Improvement>",
    "summary": "<1-2 sentences>",
    "points": ["<observation 1>", "<observation 2>", "<observation 3>"]
  }},

  "hydration_analysis": {{
    "status": "<Optimal|Good|Fair|Needs Improvement>",
    "summary": "<1-2 sentences>",
    "points": ["<point 1>", "<point 2>"]
  }},

  "physical_activity_analysis": {{
    "status": "<Optimal|Good|Fair|Needs Improvement>",
    "summary": "<1-2 sentences>",
    "points": ["<point 1>", "<point 2>", "<point 3>"]
  }},

  "food_habits_analysis": {{
    "status": "<Optimal|Good|Fair|Needs Improvement>",
    "summary": "<1-2 sentences>",
    "points": ["<point 1>", "<point 2>"]
  }},

  "stress_mood_analysis": {{
    "status": "<Balanced|Moderate|High Stress>",
    "summary": "<1-2 sentences>",
    "points": ["<point 1>", "<point 2>"]
  }},

  "positive_habits": ["<habit 1>", "<habit 2>", "<habit 3>"],
  "areas_for_improvement": ["<possible area needing attention 1>", "<area 2>", "<area 3>"],

  "daily_suggestions": [
    "<personalised wellness suggestion 1>",
    "<recommended healthy daily habit 2>",
    "<recommended healthy daily habit 3>",
    "<recommended healthy daily habit 4>",
    "<recommended healthy daily habit 5>"
  ],

  "when_to_seek_medical_advice": "<2-3 sentences explaining when to consult a qualified physician for the reported concern or persistent symptoms>",

  "weekly_progress": {{
    "hydration": <0-100 integer percentage>,
    "sleep":     <0-100 integer percentage>,
    "steps":     <0-100 integer percentage>,
    "exercise":  <0-100 integer percentage>,
    "nutrition": <0-100 integer percentage>
  }}
}}
"""


def build_user_prompt(profile: dict, latest_entry: dict, history: list) -> str:
    """Builds a sanitised, structured prompt from patient data."""
    name = str(profile.get("fullName", "Patient"))[:60]
    age = int(profile.get("age", 0)) if str(profile.get("age", "")).isdigit() else "unknown"
    sex = str(profile.get("sex", "Not specified"))[:30]
    concern = str(profile.get("primaryConcern", "General Wellness"))[:80]

    water = latest_entry.get("waterLitres", latest_entry.get("water", None))
    sleep = latest_entry.get("sleepHours", latest_entry.get("sleep", None))
    steps = latest_entry.get("steps", None)
    exercise = latest_entry.get("exerciseMinutes", latest_entry.get("exercise", None))
    food = latest_entry.get("foodHabits", latest_entry.get("food", "Not reported"))
    fruitveg = latest_entry.get("fruitVeg", "Not reported")
    stress = latest_entry.get("stressLevel", "Not reported")
    mood = latest_entry.get("mood", "Not reported")
    weight = latest_entry.get("weight", None)
    notes = str(latest_entry.get("notes", ""))[:250]
    entry_date = latest_entry.get("date", "Recent")

    hist_summary = ""
    if history:
        waters = [float(h.get("waterLitres", h.get("water", 0))) for h in history if h.get("waterLitres") or h.get("water")]
        sleeps = [float(h.get("sleepHours", h.get("sleep", 0))) for h in history if h.get("sleepHours") or h.get("sleep")]
        stepss = [int(h.get("steps", 0)) for h in history if h.get("steps")]
        exercises = [int(h.get("exerciseMinutes", h.get("exercise", 0))) for h in history if h.get("exerciseMinutes") or h.get("exercise")]

        def avg(lst):
            return round(sum(lst) / len(lst), 1) if lst else "N/A"

        hist_summary = f"""
RECENT HISTORY AVERAGES ({len(history)} entries):
  Average water intake : {avg(waters)} L/day
  Average sleep        : {avg(sleeps)} hours/night
  Average steps        : {avg(stepss)} steps/day
  Average exercise     : {avg(exercises)} minutes/day
"""

    return f"""Please analyse the following patient's lifestyle data and generate a personalised wellness report.

PATIENT PROFILE:
  Name           : {name}
  Age            : {age} years
  Sex            : {sex}
  Primary Concern: {concern}

LATEST HEALTH ENTRY (Date: {entry_date}):
  Water Intake   : {f"{water} Litres" if water is not None else "Not recorded"}
  Sleep Duration : {f"{sleep} hours" if sleep is not None else "Not recorded"}
  Daily Steps    : {f"{int(steps):,}" if steps is not None else "Not recorded"}
  Exercise       : {f"{exercise} minutes" if exercise is not None else "Not recorded"}
  Food Habits    : {food}
  Fruits/Veg     : {fruitveg}
  Stress Level   : {stress}
  Mood           : {mood}
  Weight         : {f"{weight} kg" if weight else "Not recorded"}
  Notes          : {notes or "None"}
{hist_summary}
Generate a personalised general wellness insights report following the exact JSON structure.
Include:
1. Summary of submitted information
2. Observations about lifestyle habits
3. Possible areas that need attention
4. Personalized general wellness suggestions
5. Recommended healthy daily habits
6. When to seek professional medical advice
Remember: no medical diagnoses, no medication prescriptions.
"""


def _strip_json_fences(raw_text: str) -> str:
    text = raw_text.strip()
    if text.startswith("```"):
        parts = text.split("```")
        if len(parts) >= 2:
            text = parts[1]
            if text.startswith("json"):
                text = text[4:]
    if text.endswith("```"):
        text = text[:-3]
    return text.strip()


def _gemini_rest_generate(contents: list, system_instruction: str, temperature: float = 0.4, max_tokens: int = 2048, json_mode: bool = False) -> str:
    """Calls the official Gemini API v1beta generateContent REST endpoint via urllib.request."""
    api_key = _clean_key("GEMINI_API_KEY")
    if not api_key:
        raise AIServiceError("GEMINI_API_KEY is not configured.", provider="gemini", status_code=503)

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent?key={api_key}"
    generation_config = {
        "temperature": temperature,
        "maxOutputTokens": max_tokens,
    }
    if json_mode:
        generation_config["responseMimeType"] = "application/json"

    payload = {
        "system_instruction": {"parts": [{"text": system_instruction}]},
        "contents": contents,
        "generationConfig": generation_config,
    }

    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        candidates = data.get("candidates") or []
        if not candidates:
            raise AIServiceError("Gemini API returned no candidates.", provider="gemini", status_code=502)
        parts = candidates[0].get("content", {}).get("parts", [])
        text = "".join(p.get("text", "") for p in parts).strip()
        if not text:
            raise AIServiceError("Gemini API returned an empty response.", provider="gemini", status_code=502)
        return text
    except urllib.error.HTTPError as he:
        err_body = he.read().decode("utf-8", errors="ignore")
        try:
            err_msg = json.loads(err_body).get("error", {}).get("message", err_body)
        except Exception:
            err_msg = err_body or str(he)
        raise AIServiceError(f"Gemini API HTTP {he.code}: {err_msg}", provider="gemini", status_code=502) from he
    except AIServiceError:
        raise
    except Exception as ex:
        raise AIServiceError(f"Gemini API request failed: {ex}", provider="gemini", status_code=502) from ex


def _call_gemini_analysis(prompt: str) -> dict:
    api_key = _clean_key("GEMINI_API_KEY")
    if not api_key:
        raise AIServiceError("Gemini API is not configured.", provider="gemini", status_code=503)

    try:
        if _GENAI_AVAILABLE:
            genai.configure(api_key=api_key)
            model = genai.GenerativeModel(
                model_name=GEMINI_MODEL,
                system_instruction=SYSTEM_PROMPT,
                generation_config={
                    "temperature": 0.4,
                    "top_p": 0.9,
                    "max_output_tokens": 2048,
                    "response_mime_type": "application/json",
                },
            )
            response = model.generate_content(prompt)
            raw_text = _strip_json_fences(response.text)
        else:
            raw_text = _strip_json_fences(_gemini_rest_generate(
                contents=[{"role": "user", "parts": [{"text": prompt}]}],
                system_instruction=SYSTEM_PROMPT,
                temperature=0.4,
                max_tokens=2048,
                json_mode=True,
            ))
        return json.loads(raw_text)
    except json.JSONDecodeError as je:
        raise AIServiceError(f"Gemini returned malformed JSON: {je}", provider="gemini", status_code=502) from je
    except AIServiceError:
        raise
    except Exception as ex:
        raise AIServiceError(f"Gemini API request failed: {ex}", provider="gemini", status_code=502) from ex


def _call_claude_analysis(prompt: str) -> dict:
    api_key = _clean_key("ANTHROPIC_API_KEY")
    if not api_key or not _ANTHROPIC_AVAILABLE:
        raise AIServiceError("Anthropic Claude API is not configured or SDK is missing.", provider="claude", status_code=503)

    try:
        client = anthropic.Anthropic(api_key=api_key)
        response = client.messages.create(
            model=CLAUDE_MODEL,
            max_tokens=2048,
            temperature=0.4,
            system=SYSTEM_PROMPT,
            messages=[{"role": "user", "content": prompt}],
        )
        raw_text = "".join(
            block.text for block in response.content if getattr(block, "type", "") == "text"
        )
        return json.loads(_strip_json_fences(raw_text))
    except json.JSONDecodeError as je:
        raise AIServiceError(f"Claude returned malformed JSON: {je}", provider="claude", status_code=502) from je
    except Exception as ex:
        raise AIServiceError(f"Anthropic Claude API request failed: {ex}", provider="claude", status_code=502) from ex


def _compute_fallback_scores(latest_entry: dict) -> dict:
    water = float(latest_entry.get("waterLitres", latest_entry.get("water", 0)) or 0)
    water_pct = min(100, round((water / 3.0) * 100))

    sleep = float(latest_entry.get("sleepHours", latest_entry.get("sleep", 0)) or 0)
    sleep_pct = min(100, round((sleep / 8.0) * 100)) if sleep > 0 else 0

    steps = int(latest_entry.get("steps", 0) or 0)
    steps_pct = min(100, round((steps / 10000) * 100))

    exercise = int(latest_entry.get("exerciseMinutes", latest_entry.get("exercise", 0)) or 0)
    exercise_pct = min(100, round((exercise / 60) * 100))

    food = str(latest_entry.get("foodHabits", latest_entry.get("food", ""))).lower()
    nutrition_pct = {"healthy": 90, "average": 65, "unhealthy": 35}.get(food, 60)

    overall = round((water_pct + sleep_pct + steps_pct + exercise_pct + nutrition_pct) / 5)
    return {
        "hydration": water_pct,
        "sleep": sleep_pct,
        "steps": steps_pct,
        "exercise": exercise_pct,
        "nutrition": nutrition_pct,
        "overall": overall,
    }


def generate_demo_analysis(profile: dict, latest_entry: dict, history: list) -> dict:
    """
    Structured DEMO MODE fallback used ONLY when no AI API key is configured.
    Clearly labeled as DEMO MODE.
    """
    scores = _compute_fallback_scores(latest_entry)
    overall = scores["overall"]

    if overall >= 80:
        grade, title = "Excellent", "Great Lifestyle Balance"
    elif overall >= 65:
        grade, title = "Good", "Solid Wellness Foundation"
    elif overall >= 50:
        grade, title = "Fair", "Room for Positive Growth"
    else:
        grade, title = "Needs Attention", "Let's Build Better Habits"

    age = profile.get("age", "N/A")
    sex = profile.get("sex", "Unspecified")
    concern = profile.get("primaryConcern", "General Wellness")
    water = float(latest_entry.get("waterLitres", latest_entry.get("water", 0)) or 0)
    sleep = float(latest_entry.get("sleepHours", latest_entry.get("sleep", 0)) or 0)
    steps = int(latest_entry.get("steps", 0) or 0)
    exercise = int(latest_entry.get("exerciseMinutes", latest_entry.get("exercise", 0)) or 0)
    food = str(latest_entry.get("foodHabits", latest_entry.get("food", "Average")) or "Average")
    stress = str(latest_entry.get("stressLevel", "Medium") or "Medium")
    mood = str(latest_entry.get("mood", "Normal") or "Normal")

    sleep_status = "Good" if 7 <= sleep <= 9 else "Needs Improvement"
    hydration_status = "Optimal" if water >= 3.0 else ("Good" if water >= 2.0 else "Needs Improvement")
    activity_status = "Optimal" if steps >= 10000 else ("Good" if steps >= 8000 else "Needs Improvement")
    food_status = {"healthy": "Optimal", "average": "Fair", "unhealthy": "Needs Improvement"}.get(food.lower(), "Fair")
    stress_status = {"low": "Balanced", "medium": "Moderate", "high": "High Stress"}.get(stress.lower(), "Moderate")

    return {
        "wellness_score": overall,
        "score_grade": grade,
        "score_title": f"[DEMO MODE] {title}",
        "submitted_summary": (
            f"[DEMO MODE] Profile submitted: Age {age}, Sex: {sex}, Primary Focus: {concern}. "
            f"Latest entry logs {sleep}h sleep, {water}L water, {steps:,} steps, {exercise} min exercise, "
            f"{food} diet, {stress} stress, and {mood} mood."
        ),
        "wellness_overview": (
            f"[DEMO MODE – No AI API Key Configured] Your lifestyle alignment score is {overall}/100 ({grade}). "
            f"This preview is generated locally for demonstration and is for general wellness awareness only, not a medical diagnosis."
        ),
        "sleep_analysis": {
            "status": sleep_status,
            "summary": f"You logged {sleep} hours of sleep. Most adults benefit from 7–9 hours of consistent rest.",
            "points": [
                f"Recorded {sleep}h vs. the typical 7–9h adult sleep guideline.",
                "Consistent sleep and wake times support circadian rhythm stability.",
            ],
        },
        "hydration_analysis": {
            "status": hydration_status,
            "summary": f"You logged {water}L of water intake today.",
            "points": [
                "Evenly spacing water intake across the day supports energy and focus.",
                "Adjust fluid intake upward during warm weather or exercise.",
            ],
        },
        "physical_activity_analysis": {
            "status": activity_status,
            "summary": f"You recorded {steps:,} steps and {exercise} minutes of exercise.",
            "points": [
                "Daily movement supports cardiovascular fitness and mood.",
                "Short 10-minute walking breaks help counter prolonged sitting.",
            ],
        },
        "food_habits_analysis": {
            "status": food_status,
            "summary": f"Your reported food habits are '{food}'.",
            "points": [
                "Whole grains, colorful vegetables, and lean proteins support steady energy.",
                "Consistent meal timing helps maintain balanced nutrition.",
            ],
        },
        "stress_mood_analysis": {
            "status": stress_status,
            "summary": f"Reported stress is {stress.lower()} with a {mood.lower()} mood.",
            "points": [
                "Brief breathing breaks and outdoor walks can help ease daily tension.",
            ],
        },
        "positive_habits": [
            "Consistent daily self-tracking in HealthMate AI.",
            f"Logged {steps:,} steps and {exercise} minutes of activity.",
        ],
        "areas_for_improvement": [
            "Aim for 2.5–3.0L water daily." if water < 2.5 else "Maintain steady daily hydration.",
            "Target 7–9 hours of sleep." if sleep < 7 else "Keep your consistent sleep duration.",
            "Incorporate relaxation breaks if stress feels elevated." if stress.lower() in ("medium", "high") else "Continue balanced stress management.",
        ],
        "daily_suggestions": [
            "Drink a glass of water shortly after waking up.",
            "Take a 10–15 minute walk after a meal.",
            "Dim screens 45 minutes before bedtime.",
            "Include at least two servings of vegetables in your meals today.",
            "Practice 3 minutes of slow deep breathing during busy periods.",
        ],
        "when_to_seek_medical_advice": (
            f"Consult a qualified healthcare professional if your primary concern ({concern}) worsens, "
            "persists for more than a couple of weeks, or is accompanied by unusual pain, dizziness, or breathing difficulty."
        ),
        "weekly_progress": {
            "hydration": scores["hydration"],
            "sleep": scores["sleep"],
            "steps": scores["steps"],
            "exercise": scores["exercise"],
            "nutrition": scores["nutrition"],
        },
    }


def run_analysis(profile: dict, latest_entry: dict, history: list) -> tuple[dict, str, str, bool]:
    """
    Entry point called by /api/ai/analyse.
    Returns (analysis_dict, generated_at_iso, model_used_str, is_demo_mode).
    If a real API key is configured and fails, raises AIServiceError (never fakes AI output).
    """
    generated_at = datetime.now(timezone.utc).isoformat()
    provider = get_active_provider()

    if provider == "gemini":
        user_prompt = build_user_prompt(profile, latest_entry, history)
        analysis = _call_gemini_analysis(user_prompt)
        return analysis, generated_at, f"Google Gemini ({GEMINI_MODEL})", False

    if provider == "claude":
        user_prompt = build_user_prompt(profile, latest_entry, history)
        analysis = _call_claude_analysis(user_prompt)
        return analysis, generated_at, f"Anthropic Claude ({CLAUDE_MODEL})", False

    if provider in ("gemini_missing_sdk", "claude_missing_sdk"):
        pkg = "google-generativeai" if provider == "gemini_missing_sdk" else "anthropic"
        raise AIServiceError(
            f"API key is configured, but the '{pkg}' Python package is not installed. Run: pip install {pkg}",
            provider=provider,
            status_code=503,
        )

    # No real API key configured -> explicit DEMO MODE
    analysis = generate_demo_analysis(profile, latest_entry, history)
    return analysis, generated_at, "DEMO MODE (No API Key Configured)", True


# ==============================================================================
# FEATURE 7: CONVERSATIONAL AI HEALTH CHATBOT (Multi-Turn, Gemini or Claude)
# ==============================================================================

CHATBOT_SYSTEM_INSTRUCTION = """You are HealthMate AI Wellness Assistant — an empathetic, clear, conversational wellness assistant.
Your role is to answer the user's specific questions about everyday health, hydration, nutrition, sleep habits,
physical activity, stress management, and general health awareness.

CONVERSATIONAL RULES:
1. Directly answer the specific question asked by the user. Do NOT give the same generic template for every question.
2. Maintain conversation context from previous messages so follow-up questions ("why?", "how much?", "what about evenings?") make complete sense.
3. Handle greetings warmly and naturally, then ask how you can help with their wellness today.
4. If the user's question is vague or unclear, ask 1-2 brief, helpful clarifying questions.
5. Keep explanations simple, structured, and easy to understand.

CRITICAL CLINICAL SAFETY BOUNDARIES:
1. NEVER diagnose any medical condition, disease, or illness.
2. NEVER prescribe, recommend, or adjust any medication or dosage.
3. If the user describes potentially urgent/emergency symptoms (chest pain, difficulty breathing, sudden numbness, severe bleeding, fainting, poisoning, suicidal thoughts),
   immediately state that HealthMate AI is NOT an emergency service and urge them to call 112 / 108 (India) or local emergency services immediately.
4. Encourage consulting a qualified doctor whenever symptoms are persistent, severe, or require clinical evaluation.
5. If the requested language is Kannada ('kn'), respond clearly in simple, natural Kannada (ಕನ್ನಡ). Otherwise respond in English.
"""

EMERGENCY_KEYWORDS = [
    "chest pain", "heart attack", "shortness of breath", "can't breathe", "cannot breathe",
    "difficulty breathing", "stroke", "paralysis", "sudden numbness", "severe bleeding",
    "unconscious", "passed out", "overdose", "poison", "suicide", "kill myself", "seizure",
    "severe chest pressure", "coughing blood", "ಎದೆನೋವು", "ಉಸಿರಾಟದ ತೊಂದರೆ"
]


def check_emergency_text(user_query: str) -> bool:
    """Detects whether user query contains acute emergency symptoms."""
    text = (user_query or "").lower()
    return any(keyword in text for keyword in EMERGENCY_KEYWORDS)


def _normalize_history(chat_history: list) -> list:
    """Sanitizes conversation history to [{role: 'user'|'assistant', content: str}, ...]."""
    cleaned = []
    if not isinstance(chat_history, list):
        return cleaned
    for item in chat_history[-12:]:
        if not isinstance(item, dict):
            continue
        role = item.get("role", "").lower()
        content = str(item.get("content", "")).strip()
        if role in ("user", "assistant", "model") and content:
            cleaned.append({
                "role": "assistant" if role in ("assistant", "model") else "user",
                "content": content[:2000],
            })
    return cleaned


def run_chatbot(user_message: str, chat_history: list = None, language: str = "en") -> dict:
    """
    Processes a conversational wellness inquiry using the configured AI provider
    (Google Gemini or Anthropic Claude Sonnet) with full conversation context.
    Raises AIServiceError if a configured provider fails.
    Uses clearly labeled DEMO MODE only when no API key is configured.
    """
    user_message = (user_message or "").strip()
    if not user_message:
        return {
            "reply": "Hello! How can I assist you with your general wellness, sleep, hydration, or activity today?",
            "is_emergency": False,
            "demo_mode": get_active_provider() == "demo",
            "disclaimer": "General wellness awareness only — not medical advice or diagnosis.",
            "model": "HealthMate Assistant",
        }

    # Immediate emergency guardrail check
    if check_emergency_text(user_message):
        reply = (
            "⚠️ EMERGENCY ALERT: The symptoms you mentioned may require urgent medical attention. "
            "HealthMate AI is NOT an emergency medical service. Please call India's National Emergency "
            "Number 112 or Ambulance 108 (or your local emergency number) immediately, or visit the nearest hospital."
        )
        if language == "kn":
            reply = (
                "⚠️ ತುರ್ತು ಎಚ್ಚರಿಕೆ: ನೀವು ತಿಳಿಸಿದ ಲಕ್ಷಣಗಳಿಗೆ ತಕ್ಷಣದ ವೈದ್ಯಕೀಯ ಸಹಾಯ ಬೇಕಾಗಬಹುದು. "
                "ಹೆಲ್ತ್‌ಮೇಟ್ AI ತುರ್ತು ವೈದ್ಯಕೀಯ ಸೇವೆಯಲ್ಲ. ದಯವಿಟ್ಟು ತಕ್ಷಣ 112 ಅಥವಾ ಆಂಬ್ಯುಲೆನ್ಸ್ 108 ಗೆ ಕರೆ ಮಾಡಿ "
                "ಅಥವಾ ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಗೆ ಭೇಟಿ ನೀಡಿ."
            )
        return {
            "reply": reply,
            "is_emergency": True,
            "demo_mode": False,
            "disclaimer": "For urgent symptoms, contact emergency medical services immediately.",
            "model": "Emergency Safety Guardrail",
        }

    history = _normalize_history(chat_history)
    lang_note = (
        "Respond in simple, natural Kannada (ಕನ್ನಡ)."
        if language == "kn"
        else "Respond in clear, simple English."
    )
    provider = get_active_provider()

    if provider == "gemini":
        try:
            sys_instr = f"{CHATBOT_SYSTEM_INSTRUCTION}\nLanguage instruction: {lang_note}"
            if _GENAI_AVAILABLE:
                genai.configure(api_key=_clean_key("GEMINI_API_KEY"))
                model = genai.GenerativeModel(
                    model_name=GEMINI_MODEL,
                    system_instruction=sys_instr,
                    generation_config={"temperature": 0.6, "max_output_tokens": 1024},
                )
                gemini_history = [
                    {"role": ("model" if m["role"] == "assistant" else "user"), "parts": [m["content"]]}
                    for m in history
                ]
                chat = model.start_chat(history=gemini_history)
                response = chat.send_message(user_message)
                reply_text = response.text.strip()
            else:
                contents = [
                    {"role": ("model" if m["role"] == "assistant" else "user"), "parts": [{"text": m["content"]}]}
                    for m in history
                ]
                contents.append({"role": "user", "parts": [{"text": user_message}]})
                reply_text = _gemini_rest_generate(
                    contents=contents,
                    system_instruction=sys_instr,
                    temperature=0.6,
                    max_tokens=1024,
                    json_mode=False,
                )
            return {
                "reply": reply_text,
                "is_emergency": False,
                "demo_mode": False,
                "disclaimer": "General wellness information only — not a medical diagnosis or prescription.",
                "model": f"Google Gemini ({GEMINI_MODEL})",
            }
        except AIServiceError:
            raise
        except Exception as ex:
            raise AIServiceError(f"Gemini Chat error: {ex}", provider="gemini", status_code=502) from ex

    if provider == "claude":
        try:
            client = anthropic.Anthropic(api_key=_clean_key("ANTHROPIC_API_KEY"))
            messages = [{"role": m["role"], "content": m["content"]} for m in history]
            # Ensure last message is the current user message
            if not messages or messages[-1]["role"] != "user" or messages[-1]["content"] != user_message:
                messages.append({"role": "user", "content": user_message})
            response = client.messages.create(
                model=CLAUDE_MODEL,
                max_tokens=1024,
                temperature=0.6,
                system=f"{CHATBOT_SYSTEM_INSTRUCTION}\nLanguage instruction: {lang_note}",
                messages=messages,
            )
            reply_text = "".join(
                block.text for block in response.content if getattr(block, "type", "") == "text"
            ).strip()
            return {
                "reply": reply_text,
                "is_emergency": False,
                "demo_mode": False,
                "disclaimer": "General wellness information only — not a medical diagnosis or prescription.",
                "model": f"Anthropic Claude ({CLAUDE_MODEL})",
            }
        except Exception as ex:
            raise AIServiceError(f"Claude Chat error: {ex}", provider="claude", status_code=502) from ex

    if provider in ("gemini_missing_sdk", "claude_missing_sdk"):
        pkg = "google-generativeai" if provider == "gemini_missing_sdk" else "anthropic"
        raise AIServiceError(
            f"AI API key is set, but '{pkg}' is not installed. Run: pip install {pkg}",
            provider=provider,
            status_code=503,
        )

    # Clearly labeled DEMO MODE when no API key is configured
    q = user_message.lower()
    if any(g in q for g in ("hi", "hello", "hey", "namaste", "ನಮಸ್ಕಾರ")) and len(q.split()) <= 4:
        reply = (
            "[DEMO MODE – No API Key Configured] Hello! I'm your HealthMate AI Wellness Assistant. "
            "Ask me about sleep hygiene, hydration, nutrition, exercise, or stress management—or add your "
            "GEMINI_API_KEY or ANTHROPIC_API_KEY in .env for live AI conversations."
        )
    elif len(q.split()) <= 2 and "?" not in q:
        reply = (
            f"[DEMO MODE] Could you share a bit more detail about '{user_message}'? For example, are you asking "
            "about daily habits, sleep, hydration, or physical activity?"
        )
    elif any(k in q for k in ("water", "hydrate", "hydration", "drink", "ನೀರು")):
        reply = (
            "[DEMO MODE] Most adults do well aiming for roughly 2.5–3.0 litres of water spread evenly across the day, "
            "increasing slightly during exercise or hot weather. Pale yellow urine is a simple hydration indicator."
        )
    elif any(k in q for k in ("sleep", "insomnia", "tired", "rest", "ನಿದ್ರೆ")):
        reply = (
            "[DEMO MODE] For better sleep quality, try keeping a fixed wake-up time, dimming bright screens 45 minutes "
            "before bed, and keeping your bedroom cool and dark. If poor sleep lasts several weeks, consult a doctor."
        )
    elif any(k in q for k in ("exercise", "workout", "walk", "steps", "ವ್ಯಾಯಾಮ")):
        reply = (
            "[DEMO MODE] A practical target is ~150 minutes of moderate aerobic activity per week (such as brisk 30-minute walks "
            "5 days a week) plus light strength or stretching twice weekly."
        )
    elif any(k in q for k in ("food", "diet", "nutrition", "eat", "meal", "ಆಹಾರ")):
        reply = (
            "[DEMO MODE] A balanced plate generally pairs half vegetables/fruits, a quarter whole grains, and a quarter "
            "lean protein, while limiting sugary drinks and ultra-processed snacks."
        )
    elif any(k in q for k in ("stress", "anxiety", "relax", "mood", "ಒತ್ತಡ")):
        reply = (
            "[DEMO MODE] Slow diaphragmatic breathing (inhale 4s, exhale 6s), short outdoor walks, and taking regular breaks "
            "from screens can help calm day-to-day stress. Speak with a healthcare professional if stress feels overwhelming."
        )
    else:
        reply = (
            f"[DEMO MODE – Add GEMINI_API_KEY or ANTHROPIC_API_KEY in .env for live AI] "
            f"You asked: \"{user_message}\". In Demo Mode, I can share general tips on sleep, hydration, nutrition, "
            f"exercise, and stress. For any persistent health symptoms, please consult a qualified doctor."
        )

    return {
        "reply": reply,
        "is_emergency": False,
        "demo_mode": True,
        "disclaimer": "DEMO MODE: General wellness awareness only — not medical advice or diagnosis.",
        "model": "DEMO MODE (No API Key Configured)",
    }
