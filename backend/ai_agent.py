import google.generativeai as genai
import os
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel('gemini-pro')
else:
    model = None
def generate_caption(prompt: str, tone: str = "casual") -> str:
    if not model: return "Caption unavailable."
    return model.generate_content(f"Caption for: {prompt}. Tone: {tone}.").text
def generate_reply(message_text: str) -> str:
    if not model: return "Reply unavailable."
    return model.generate_content(f"Reply to DM: '{message_text}'.").text
