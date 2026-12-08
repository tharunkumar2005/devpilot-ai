
import { useState } from "react";
import { GitBranch, ArrowRight, Loader2 } from "lucide-react";
import { analyzeRepository, indexRepository } from "../services/api";

function RepositoryPanel({ onRepositoryAnalyzed,onRepositoryIndexed }) {
  const [repoUrl, setRepoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [indexing, setIndexing] = useState(false);
  const [indexResult, setIndexResult] = useState(null);
  

  async function handleAnalyze() {
    if (!repoUrl.trim()) {
      setError("Please enter a GitHub repository URL.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setResult(null);

      const data = await analyzeRepository(repoUrl);
      onRepositoryAnalyzed(data.repository.full_name);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleIndex() {
  try {
    setIndexing(true);
    setError("");
    setIndexResult(null);

    const data = await indexRepository(repoUrl);
    setIndexResult(data);
    onRepositoryIndexed(data);
  } catch (err) {
    setError(err.message);
  } finally {
    setIndexing(false);
  }
}

  return (
    <section className="repository-panel">
      <div className="panel-heading">
        <div className="panel-icon">
          <GitBranch size={22} />
        </div>

        <div>
          <h3>Connect a repository</h3>
          <p>Analyze your GitHub codebase with AI.</p>
        </div>
      </div>

      <div className="repository-input">
        <input
          type="text"
          value={repoUrl}
          onChange={(e) => setRepoUrl(e.target.value)}
          placeholder="https://github.com/username/repository"
        />

        <button onClick={handleAnalyze} disabled={loading}>
          {loading ? (
            <>
              <Loader2 size={17} className="spinner" />
              Analyzing...
            </>
          ) : (
            <>
              Analyze Repository
              <ArrowRight size={17} />
            </>
          )}
        </button>
      </div>

      <div className="repository-hint">
        <GitBranch size={15} />
        Public GitHub repositories supported
      </div>

      {error && <p className="error-message">{error}</p>}

      
{result && (
  <div className="analysis-result">
    <h3>✓ Repository analyzed successfully!</h3>

    <p>
      <strong>Repository:</strong>{" "}
      {result.repository.full_name}
    </p>

    <p>
      <strong>Default branch:</strong>{" "}
      {result.repository.default_branch}
    </p>

    <p>
      <strong>Description:</strong>{" "}
      {result.repository.description || "No description provided"}
    </p>

    <div className="repository-languages">
      <strong>Languages detected:</strong>

      <div className="language-list">
        {Object.entries(result.languages).map(
          ([language, bytes]) => (
            <span className="language-tag" key={language}>
              {language} · {bytes} bytes
            </span>
          )
        )}
      </div>
    </div>
  </div>
)}

<button
  className="index-button"
  onClick={handleIndex}
  disabled={indexing}
>
  {indexing ? "Indexing Repository..." : "Index Repository"}
</button>

{indexResult && (
  <div className="index-success">
    <h3>✓ Indexing completed!</h3>

    <p>
      Files processed: {indexResult.files_processed}
    </p>

    <p>
      Code chunks indexed: {indexResult.chunks_indexed}
    </p>

    <p>
      Repository: {indexResult.repository}
    </p>
  </div>
)}


    </section>
  );
}

export default RepositoryPanel;
