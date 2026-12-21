
import ollama


def generate_code_answer(question, code_context):

    prompt = f"""
You are DevPilot AI, an expert software engineering assistant.

The user has selected a piece of source code from their repository.

Analyze the provided code and answer the user's request.

Instructions:
1. Explain the code clearly and accurately.
2. If asked, explain the code line by line.
3. Identify potential bugs only when supported by the code.
4. Suggest improvements when requested.
5. Never invent implementation details.
6. If the code lacks enough context, clearly mention that.
7. Use Markdown formatting for readability.

USER REQUEST:
{question}

SELECTED SOURCE CODE:
{code_context}

Provide a clear, useful answer.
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
