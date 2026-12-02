from fastapi import FastAPI
from pydantic import BaseModel

app= FastAPI(
    title="DivPilot AI",
    description="AI-powered Codebase Intelligence Platform.",
    version="1.0.0",
)

class RepositoryRequest(BaseModel):
    repo_url: str

@app.get("/")
def home():
    return {"message": "Welcome to DivPilot AI!",
            "status" : "running"
    }

@app.post("/analyze")
def analyze_repository(request: RepositoryRequest):
    return{
        "message": "Repository received successfully.",
        "repository": request.repo_url,
        "status": "pending_analysis"
    }
    