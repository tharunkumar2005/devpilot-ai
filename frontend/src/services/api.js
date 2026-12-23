
const API_BASE_URL = "http://127.0.0.1:8000";

export async function analyzeRepository(repoUrl) {
  const response = await fetch(`${API_BASE_URL}/analyze`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      repo_url: repoUrl,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Repository analysis failed");
  }

  return data;
}

export async function indexRepository(repoUrl) {
  const response = await fetch(`${API_BASE_URL}/index`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      repo_url: repoUrl,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Repository indexing failed");
  }

  return data;
}

export async function askRepository(repoName, question, history = []) {
  const response = await fetch(`${API_BASE_URL}/ask`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      repo_name: repoName,
      question,
      history,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to get AI response");
  }

  return data;
}

export async function fetchRepositoryFiles(repoUrl) {
  const response = await fetch(`${API_BASE_URL}/files`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      repo_url: repoUrl,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to fetch repository files");
  }

  return data;
}


export async function explainCode(question, code, filePath, mode = "explain") {
  const response = await fetch(`${API_BASE_URL}/explain-code`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      question,
      code,
      file_path: filePath,
      mode,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to analyze code");
  }

  return data;
}


export async function fetchArchitecture(repoUrl) {
  const response = await fetch(`${API_BASE_URL}/architecture`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      repo_url: repoUrl,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to analyze repository architecture"
    );
  }

  return data;
}
