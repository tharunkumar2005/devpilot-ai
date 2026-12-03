import requests
from urllib.parse import quote



def get_repository_info(owner: str, repo: str):

    url = f"https://api.github.com/repos/{owner}/{repo}"

    response = requests.get(
        url,
        headers={"Accept": "application/vnd.github+json"},
        timeout=15
    )

    if response.status_code == 404:
        return {"error": "Repository not found"}

    if response.status_code == 403:
        return {"error": "GitHub API rate limit exceeded or access denied"}

    response.raise_for_status()

    data = response.json()

    return {
        "name": data["name"],
        "full_name": data["full_name"],
        "description": data["description"],
        "stars": data["stargazers_count"],
        "forks": data["forks_count"],
        "default_branch": data["default_branch"],
        "html_url": data["html_url"]
    }


def get_repository_languages(owner: str, repo: str):

    url = f"https://api.github.com/repos/{owner}/{repo}/languages"

    response = requests.get(url, timeout=15)
    response.raise_for_status()

    return response.json()



def get_repository_files(owner, repo, max_files=20):
    """Fetch a limited selection of text source files from a public GitHub repo."""

    base_url = f"https://api.github.com/repos/{owner}/{repo}"
    headers = {"Accept": "application/vnd.github+json"}

    # Get the repository's default branch
    repo_response = requests.get(base_url, headers=headers, timeout=15)
    repo_response.raise_for_status()
    default_branch = repo_response.json()["default_branch"]

    # Get the repository's file tree
    tree_url = (
        f"{base_url}/git/trees/"
        f"{quote(default_branch, safe='')}?recursive=1"
    )
    tree_response = requests.get(tree_url, headers=headers, timeout=20)
    tree_response.raise_for_status()

    tree = tree_response.json().get("tree", [])

    allowed_extensions = {
        ".py", ".js", ".jsx", ".ts", ".tsx",
        ".java", ".go", ".rs", ".cpp", ".c", ".h",
        ".cs", ".php", ".rb", ".swift", ".kt",
        ".md", ".json", ".yaml", ".yml", ".toml",
        ".html", ".css", ".sql", ".sh"
    }

    ignored_directories = {
        "node_modules", "venv", ".venv", "__pycache__",
        "dist", "build", ".git"
    }

    files = []
    total_bytes = 0

    for item in tree:
        if item.get("type") != "blob":
            continue

        path = item["path"]
        parts = path.split("/")
        extension = "." + path.rsplit(".", 1)[-1].lower() if "." in path else ""

        if any(part in ignored_directories for part in parts):
            continue

        if extension not in allowed_extensions:
            continue

        # Avoid downloading unusually large files
        size = item.get("size", 0)
        if size > 100_000 or total_bytes + size > 1_000_000:
            continue

        raw_url = (
            f"https://raw.githubusercontent.com/{owner}/{repo}/"
            f"{quote(default_branch, safe='')}/{quote(path, safe='/')}"
        )

        response = requests.get(raw_url, timeout=15)
        response.raise_for_status()

        content = response.text

        files.append({
            "path": path,
            "content": content
        })

        total_bytes += size

        if len(files) >= max_files:
            break

    return files
