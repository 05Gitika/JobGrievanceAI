from google import genai
from dotenv import load_dotenv
import os

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    print("Gemini API key not found!")
else:
    print("Gemini API key loaded successfully!")

client = genai.Client(api_key=api_key) if api_key else None

print("Gemini SDK initialized successfully!" if client else "Setup incomplete.")