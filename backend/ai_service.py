
import ollama



def generate_code_answer(question, code_context, history=None):

    if history is None:
        history = []

    messages = [
        {
            "role": "system",
            "content": """
You are DevPilot AI, an expert software engineering assistant.

You help developers understand and analyze their GitHub repositories.

Instructions:
1. Use the provided repository code as your primary source.
2. Explain code clearly and accurately.
3. Answer follow-up questions using conversation history.
4. Identify bugs only when supported by the available code.
5. Never invent implementation details.
6. If information is missing, clearly mention it.
7. Use Markdown formatting for readability.
"""
        }
    ]

    # Add previous conversation messages
    for message in history:
        if message.get("role") in ["user", "assistant"]:
            messages.append({
                "role": message["role"],
                "content": message["content"]
            })

    # Add the latest question and repository context
    messages.append({
        "role": "user",
        "content": f"""
REPOSITORY CODE CONTEXT:

{code_context}

USER QUESTION:
{question}

Answer using the repository context and previous conversation.
"""
    })

    response = ollama.chat(
        model="qwen2.5-coder:1.5b",
        messages=messages
    )

    return response["message"]["content"]


def review_code(code, language="python"):

    messages = [
        {
            "role": "system",
            "content": """
You are DevPilot AI, an expert senior software engineer
and code reviewer.

Review the submitted code carefully.

Look for:
1. Bugs and logical errors.
2. Security vulnerabilities.
3. Performance problems.
4. Code quality and maintainability issues.

For every issue:
- Explain the problem.
- Mention its severity (Critical, High, Medium, or Low).
- Suggest a practical fix.

If no issues are found, clearly say so.

Do not invent problems. Only report issues supported
by the submitted code.

Format your review using Markdown.
"""
        },
        {
            "role": "user",
            "content": f"""
Programming Language: {language}

Review the following code:

```{language}
{code}
```
"""
        }
    ]

    response = ollama.chat(
        model="qwen2.5-coder:1.5b",
        messages=messages
    )

    return response["message"]["content"]

