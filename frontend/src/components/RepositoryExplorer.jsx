
import { useState } from "react";
import { Search, FileCode, ExternalLink, FolderGit2 } from "lucide-react";
import { fetchRepositoryFiles } from "../services/api";

function RepositoryExplorer({ repoUrl }) {
  const [files, setFiles] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
                  <span>{selectedFile.path}</span>
                  <a href={githubUrl} target="_blank" rel="noreferrer">
                    View on GitHub <ExternalLink size={14} />
                  </a>
                </div>
                <pre>
                  <code>{selectedFile.content}</code>
                </pre>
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
