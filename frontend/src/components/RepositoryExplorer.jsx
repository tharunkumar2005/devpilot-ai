
import { useState } from "react";
import {
  Search,
  FileCode,
  ExternalLink,
  FolderGit2,
  Copy,
  Check,
  Sparkles
} from "lucide-react";
import { fetchRepositoryFiles } from "../services/api";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { explainCode } from "../services/api";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function getLanguage(filePath) {
  const extension = filePath.split(".").pop().toLowerCase();

  const languages = {
    py: "python",
    js: "javascript",
    jsx: "jsx",
    ts: "typescript",
    tsx: "tsx",
    html: "html",
    css: "css",
    json: "json",
    md: "markdown",
    sql: "sql",
    yml: "yaml",
    yaml: "yaml",
    sh: "bash",
  };

  return languages[extension] || "text";
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} Bytes`;
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function RepositoryExplorer({ repoUrl }) {
  const [files, setFiles] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [explanation, setExplanation] = useState("");
  const [explaining, setExplaining] = useState(false);
  const [explainError, setExplainError] = useState("");
  const [analysisMode, setAnalysisMode] = useState("explain");

async function handleExplainCode(mode = analysisMode) {
  if (!selectedFile) return;

  try {
    setExplaining(true);
    setExplainError("");
    setExplanation("");
    setAnalysisMode(mode);

    const data = await explainCode(
      "Analyze this code.",
      selectedFile.content,
      selectedFile.path,
      mode
    );

    setExplanation(data.answer);
  } catch (error) {
    setExplainError(error.message);
  } finally {
    setExplaining(false);
  }
}

  async function handleCopy() {
  try {
    await navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 2000);
  } catch (error) {
    console.error("Failed to copy code:", error);
  }
}

  async function handleLoadFiles() {
    try {
      setLoading(true);
      setError("");

      const data = await fetchRepositoryFiles(repoUrl);

console.log("Repository files response:", data);

setFiles(Array.isArray(data.files) ? data.files : []);
setSelectedFile(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const filteredFiles = files.filter((file) =>
    file.path.toLowerCase().includes(search.toLowerCase())
  );

  const githubUrl = selectedFile
    ? `https://github.com/${repoUrl.replace(/\.git$/, "").split("github.com/")[1]}/blob/HEAD/${selectedFile.path
        .split("/")
        .map(encodeURIComponent)
        .join("/")}`
    : "";

  const selectedContent = selectedFile?.content ?? "";

const lineCount = selectedContent
  ? selectedContent.split(/\r\n|\r|\n/).length
  : 0;

const fileSize = new Blob([selectedContent]).size;

const selectedLanguage = selectedFile
  ? getLanguage(selectedFile.path)
  : "";

  return (
    <section className="explorer-panel">
      <div className="explorer-header">
        <div>
          <h2>
            <FolderGit2 size={20} /> Repository Explorer
          </h2>
          <p>Browse and inspect your repository files.</p>
        </div>

        <button onClick={handleLoadFiles} disabled={loading || !repoUrl}>
          {loading ? "Loading..." : "Load Files"}
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      {files.length > 0 && (
        <div className="explorer-content">
          <div className="file-browser">
            <div className="file-search">
              <Search size={16} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search files..."
              />
            </div>

            <p className="file-count">{filteredFiles.length} files</p>

            <div className="file-list">
              {filteredFiles.map((file) => (
                <button
                  key={file.path}
                  className={`file-item ${
                    selectedFile?.path === file.path ? "active" : ""
                  }`}
                  onClick={() => setSelectedFile(file)}
                >
                  <FileCode size={15} />
                  <span>{file.path}</span>
                </button>
              ))}

              {filteredFiles.length === 0 && <p>No matching files found.</p>}
            </div>
          </div>

          <div className="code-preview">
            {selectedFile ? (
              <>
                <div className="code-preview-header">
  <div className="file-info">
  <span className="file-name">{selectedFile.path}</span>

  <div className="file-metadata">
    <span>{selectedLanguage.toUpperCase()}</span>
    <span>{lineCount} lines</span>
    <span>{formatFileSize(fileSize)}</span>
  </div>
</div>
  <button
  onClick={handleExplainCode}
  disabled={explaining}
  className="explain-button"
>
  <Sparkles size={14} />
  {explaining ? "Analyzing..." : "Explain Code"}
</button>
<div className="analysis-modes">
  <button
    className={analysisMode === "explain" ? "active" : ""}
    onClick={() => handleExplainCode("explain")}
    disabled={explaining}
  >
    Explain
  </button>

  <button
    className={analysisMode === "line_by_line" ? "active" : ""}
    onClick={() => handleExplainCode("line_by_line")}
    disabled={explaining}
  >
    Line by Line
  </button>

  <button
    className={analysisMode === "bugs" ? "active" : ""}
    onClick={() => handleExplainCode("bugs")}
    disabled={explaining}
  >
    Find Bugs
  </button>

  <button
    className={analysisMode === "improve" ? "active" : ""}
    onClick={() => handleExplainCode("improve")}
    disabled={explaining}
  >
    Improve Code
  </button>
</div>
  <div className="preview-actions">
    <button onClick={handleCopy} className="copy-file-button">
      {copied ? <Check size={14} /> : <Copy size={14} />}
      {copied ? "Copied!" : "Copy"}
    </button>

    <a href={githubUrl} target="_blank" rel="noreferrer">
      View on GitHub <ExternalLink size={14} />
    </a>
  </div>
</div>
                <SyntaxHighlighter
  language={getLanguage(selectedFile.path)}
  style={oneDark}
  showLineNumbers
  wrapLongLines
  customStyle={{
    margin: 0,
    padding: "18px",
    background: "#0b1220",
    fontSize: "13px",
    lineHeight: "1.7",
    borderRadius: 0,
  }}
>
  {selectedFile.content}
</SyntaxHighlighter>
{explainError && (
  <p className="error-message">{explainError}</p>
)}

{explanation && (
  <div className="explanation-panel">
    <h3>
      <Sparkles size={18} />
      AI Code Explanation
    </h3>

    <ReactMarkdown remarkPlugins={[remarkGfm]}>
      {explanation}
    </ReactMarkdown>
  </div>
)}
              </>
            ) : (
              <div className="empty-preview">
                <FileCode size={32} />
                <p>Select a file to view its source code.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {files.length === 0 && !loading && !error && (
        <p className="explorer-empty">
          Click "Load Files" to browse your repository.
        </p>
      )}
    </section>
  );
}

export default RepositoryExplorer;
