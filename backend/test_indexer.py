
from codebase_indexer import (
    index_repository,
    search_codebase
)


sample_files = [
    {
        "path": "auth.py",
        "content": """
def login(username, password):
    if username == "admin" and password == "1234":
        return "Login successful"

    return "Invalid credentials"


def logout():
    return "User logged out"
"""
    },
    {
        "path": "database.py",
        "content": """
def connect_database():
    print("Database connected")


def get_user(user_id):
    print("Fetching user from database")
"""
    }
]


repo_name = "devpilot-test"

print("Indexing sample repository...")

count = index_repository(
    sample_files,
    repo_name
)

print(f"Indexed {count} code chunks.")

print("\nSearching for authentication code...")

results = search_codebase(
    "How does user login work?",
    repo_name
)

for document, metadata in zip(
    results["documents"][0],
    results["metadatas"][0]
):
    print("\nFile:", metadata["file_path"])
    print("Code:", document)
