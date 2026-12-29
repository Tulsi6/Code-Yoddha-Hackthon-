
import os
from dotenv import load_dotenv
from google import genai

# Load environment variables from .env
load_dotenv()

# Get API key
api_key = os.getenv("GEMMA_API_KEY")

if not api_key:
    raise ValueError(
        "API key not found! Please check your .env file."
    )

# Get model name
MODEL = os.getenv(
    "GEMMA_MODEL",
    "gemma-4-26b-a4b-it"
)

# Connect to Google Gemma
client = genai.Client(api_key=api_key)

print("=" * 45)
print("       CODE YODDHA - CODE SAATHI")
print("=" * 45)

print("\nConnecting to Gemma AI...")

try:

    response = client.models.generate_content(
        model=MODEL,
        contents="""
        You are Code Saathi, a friendly AI coding teacher
        inside Code Yoddha.

        Introduce yourself to a beginner student.
        Explain how you can help them learn programming,
        debug errors and solve coding challenges.

        Keep your response simple and encouraging.
        """
    )

    print("\nCode Saathi says:")
    print("-" * 45)

    print(response.text or "No response received from Gemma.")

    print("\n" + "=" * 45)
    print("GEMMA CONNECTION SUCCESSFUL!")
    print("=" * 45)

except Exception as error:

    print("\nGemma connection failed!")

    print("Error:", str(error))

    print("\nPlease check:")
    print("1. Internet connection")
    print("2. GEMMA_API_KEY in .env")
    print("3. Model name in .env")
    print("4. Google AI Studio API access")
