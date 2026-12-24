
import { useState } from "react";
import { reviewCode } from "../services/api";

function CodeReview() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("python");
  const [review, setReview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleReview() {
    if (!code.trim() || loading) return;

    setLoading(true);
    setError("");
    setReview("");

    try {
      const result = await reviewCode(code, language);
      setReview(result.review);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="code-review-panel">
      <div className="code-review-heading">
        <h2>AI Code Review</h2>
        <p>Find bugs, security issues, and performance improvements.</p>
      </div>

      <div className="code-review-controls">
        <label htmlFor="review-language">
          Programming Language
        </label>

        <select
          id="review-language"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
        >
          <option value="python">Python</option>
          <option value="javascript">JavaScript</option>
          <option value="typescript">TypeScript</option>
          <option value="java">Java</option>
          <option value="cpp">C++</option>
        </select>
      </div>

      <textarea
        className="code-review-editor"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="Paste your code here..."
        rows={14}
      />

      <button
        className="code-review-button"
        onClick={handleReview}
        disabled={loading || !code.trim()}
      >
        {loading ? "Reviewing Code..." : "Review Code"}
      </button>

      {error && (
        <p className="error-message">{error}</p>
      )}

      {review && (
        <div className="code-review-results">
          <h3>Review Results</h3>
          <pre>{review}</pre>
        </div>
      )}
    </section>
  );
}

export default CodeReview;
