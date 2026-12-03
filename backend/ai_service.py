
import ollama


def generate_code_answer(question, code_context):

    prompt = f"""
You are DevPilot AI, an expert software engineering assistant.

Answer the user's question using the repository code below.

If the code does not contain enough information,
clearly say so. Never invent implementation details.

USER QUESTION:
{question}

REPOSITORY CODE:
{code_context}

Explain clearly and mention relevant file names.
"""

    response = ollama.chat(
        model="qwen2.5-coder:1.5b",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ]
    )

    return response["message"]["content"]
