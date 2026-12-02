
import requests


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
