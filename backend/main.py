from fastapi import FastAPI, HTTPException
from codebase_indexer import index_repository
from pydantic import BaseModel, HttpUrl
from urllib.parse import urlparse
from codebase_indexer import search_codebase
from fastapi.middleware.cors import CORSMiddleware
from dependency_analyzer import analyze_python_dependencies
from ai_service import generate_code_answer, review_code
import requests
from github_service import (
    get_repository_info,
    get_repository_languages,
    get_repository_files
)

app = FastAPI(
    title="DevPilot AI",
    description="AI-powered Codebase Intelligence Platform"
)


class RepositoryRequest(BaseModel):
    repo_url: HttpUrl


@app.get("/")
def home():
    return {
        "message": "Welcome to DevPilot AI!",
        "status": "running"
    }


@app.post("/analyze")
def analyze_repository(request: RepositoryRequest):

    url = str(request.repo_url)
    parts = url.rstrip("/").split("/")

    if (
        len(parts) != 5
        or parts[0] != "https:"
        or parts[2] != "github.com"
        or not parts[3]
        or not parts[4]
    ):
        raise HTTPException(
            status_code=400,
            detail="Enter a valid GitHub repository URL"
        )

    owner = parts[3]
    repo = parts[4]

    try:
        info = get_repository_info(owner, repo)

        if "error" in info:
            raise HTTPException(
                status_code=404,
                detail=info["error"]
            )

        languages = get_repository_languages(owner, repo)

        return {
            "repository": info,
            "languages": languages,
            "status": "success"
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="Unable to retrieve repository information"
        )

@app.post("/files")
def fetch_repository_files(request: RepositoryRequest):
    parsed_url = urlparse(str(request.repo_url))
    parts = parsed_url.path.strip("/").split("/")

    if len(parts) < 2 or parsed_url.hostname != "github.com":
        raise HTTPException(
            status_code=400,
            detail="Please provide a valid GitHub repository URL."
        )

    owner = parts[0]
    repo = parts[1].removesuffix(".git")

    try:
        files = get_repository_files(owner, repo)

        return {
            "repository": f"{owner}/{repo}",
            "file_count": len(files),
            "files": files
        }

    except requests.RequestException as error:
        raise HTTPException(
            status_code=502,
            detail=f"GitHub request failed: {str(error)}"
        )


@app.post("/index")
def index_github_repository(request: RepositoryRequest):
    parsed_url = urlparse(str(request.repo_url))
    parts = parsed_url.path.strip("/").split("/")

    if len(parts) < 2 or parsed_url.hostname != "github.com":
        raise HTTPException(
            status_code=400,
            detail="Please provide a valid GitHub repository URL."
        )

    owner = parts[0]
    repo = parts[1].removesuffix(".git")
    repo_name = f"{owner}/{repo}"

    try:
        files = get_repository_files(owner, repo)

        if not files:
            raise HTTPException(
                status_code=404,
                detail="No supported source files found."
            )

        chunk_count = index_repository(
            files,
            repo_name
        )

        return {
            "message": "Repository indexed successfully!",
            "repository": repo_name,
            "files_processed": len(files),
            "chunks_indexed": chunk_count
        }

    except requests.RequestException as error:
        raise HTTPException(
            status_code=502,
            detail=f"GitHub request failed: {str(error)}"
        )


class CodeSearchRequest(BaseModel):
    repo_name: str
    question: str


@app.post("/search")
def search_repository_code(request: CodeSearchRequest):
    try:
        results = search_codebase(
            request.question,
            request.repo_name
        )

        matches = []

        if results["documents"] and results["documents"][0]:
            for document, metadata in zip(
                results["documents"][0],
                results["metadatas"][0]
            ):
                matches.append({
                    "file_path": metadata["file_path"],
                    "code": document
                })

        return {
            "repository": request.repo_name,
            "question": request.question,
            "matches": matches
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


class AIQuestionRequest(BaseModel):
    repo_name: str
    question: str
    history: list[dict] = []    

class CodeReviewRequest(BaseModel):
    code: str
    language: str = "python"



@app.post("/ask")
def ask_question(request: AIQuestionRequest):
    results = search_codebase(
        request.question,
        request.repo_name,
        results_count=5
    )

    documents = results["documents"][0]
    metadatas = results["metadatas"][0]

    if not documents:
        raise HTTPException(
            status_code=404,
            detail="No relevant code found. Index the repository first."
        )

    code_context_parts = []
    sources = []

    for document, metadata in zip(documents, metadatas):
        file_path = metadata["file_path"]

        code_context_parts.append(
            f"FILE: {file_path}\nCODE:\n{document}"
        )

        if file_path not in sources:
            sources.append(file_path)

    code_context = "\n\n".join(code_context_parts)

    answer = generate_code_answer(
        request.question,
        code_context,
        request.history
    )

    return {
        "repository": request.repo_name,
        "question": request.question,
        "answer": answer,
        "sources": sources
    }


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



class CodeExplanationRequest(BaseModel):
    question: str
    code: str
    file_path: str
    mode: str = "explain"



@app.post("/explain-code")
def explain_code(request: CodeExplanationRequest):

    if not request.code.strip():
        raise HTTPException(
            status_code=400,
            detail="Please select some code to explain."
        )

    prompts = {
        "explain": "Explain what this code does clearly.",
        "line_by_line": "Explain this code line by line.",
        "bugs": "Identify potential bugs and explain why they may occur. Only report issues supported by the code.",
        "improve": "Suggest ways to improve this code. Include an improved version when appropriate."
    }

    if request.mode not in prompts:
        raise HTTPException(
            status_code=400,
            detail="Invalid analysis mode."
        )

    code_context = f"""
FILE: {request.file_path}

SELECTED CODE:
{request.code}
"""

    try:
        answer = generate_code_answer(
            prompts[request.mode],
            code_context
        )

        return {
            "file_path": request.file_path,
            "mode": request.mode,
            "answer": answer
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"AI explanation failed: {str(error)}"
        )



@app.post("/architecture")
def get_repository_architecture(request: RepositoryRequest):

    url = str(request.repo_url)
    parts = url.rstrip("/").split("/")

    if (
        len(parts) != 5
        or parts[0] != "https:"
        or parts[2] != "github.com"
        or not parts[3]
        or not parts[4]
    ):
        raise HTTPException(
            status_code=400,
            detail="Enter a valid GitHub repository URL"
        )

    owner = parts[3]
    repo = parts[4]

    try:
        files = get_repository_files(owner, repo)

        if not files:
            raise HTTPException(
                status_code=404,
                detail="No repository files found."
            )

        architecture = analyze_python_dependencies(files)

        return {
            "repository": f"{owner}/{repo}",
            "file_count": len(architecture["nodes"]),
            "dependency_count": len(architecture["edges"]),
            "architecture": architecture
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Architecture analysis failed: {str(error)}"
        )

@app.post("/review-code")
def review_code_endpoint(request: CodeReviewRequest):

    if not request.code.strip():
        raise HTTPException(
            status_code=400,
            detail="Code cannot be empty."
        )

    try:
        review = review_code(
            request.code,
            request.language
        )

        return {
            "review": review
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Code review failed: {str(error)}"
        )   

