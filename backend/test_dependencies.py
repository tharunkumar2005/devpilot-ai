
from dependency_analyzer import analyze_python_dependencies


# Sample repository files
files = [
    {
        "path": "main.py",
        "content": """
import ai_service
import github_service

def start():
    pass
"""
    },
    {
        "path": "ai_service.py",
        "content": """
import ollama

def generate_answer():
    pass
"""
    },
    {
        "path": "github_service.py",
        "content": """
import requests

def get_repository():
    pass
"""
    },
    {
        "path": "codebase_indexer.py",
        "content": """
import chromadb

def index_repository():
    pass
"""
    }
]


result = analyze_python_dependencies(files)

print("\nDEPENDENCY NODES:")
for node in result["nodes"]:
    print(node)

print("\nDEPENDENCY EDGES:")
for edge in result["edges"]:
    print(edge)

print("\nTotal files:", len(result["nodes"]))
print("Total dependencies:", len(result["edges"]))
