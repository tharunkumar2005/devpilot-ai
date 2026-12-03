from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, HttpUrl
from urllib.parse import urlparse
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