
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import RepositoryPanel from "./components/RepositoryPanel";
import AssistantPanel from "./components/AssistantPanel";
import RepositoryExplorer from "./components/RepositoryExplorer";
import ArchitectureGraph from "./components/ArchitectureGraph";
import {
  FolderCode,
  FileCode2,
  Database,
  MessageSquare
} from "lucide-react";
import { useState } from "react";
import "./App.css";

function App() {
  const [repoName, setRepoName] = useState("");
  const [indexStats, setIndexStats] = useState(null);
  const [questionCount, setQuestionCount] = useState(0);
  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header />

        <div className="dashboard-content">
          <div className="welcome-section">
            <span className="eyebrow">DEVELOPER WORKSPACE</span>
            <h1>Welcome to DevPilot AI</h1>
            <p>
              Your intelligent companion for understanding,
              exploring and analyzing codebases.
            </p>
          </div>
          <RepositoryPanel
  onRepositoryAnalyzed={(name) => setRepoName(name)}
  onRepositoryIndexed={(data) => setIndexStats(data)}
/>
{repoName && (
  <RepositoryExplorer
    repoUrl={`https://github.com/${repoName}`}
  />
)}
{repoName && (
  <ArchitectureGraph
    repoUrl={`https://github.com/${repoName}`}
  />
)}
          

          <div className="stats-grid">
            <div className="stat-card">
              <FolderCode />
              <h3>Repositories</h3>
              <strong>{repoName ? 1 : 0}</strong>
              <span>Connected projects</span>
            </div>
            

            <div className="stat-card">
              <FileCode2 />
              <h3>Files Indexed</h3>
              <strong>{indexStats?.files_processed ?? 0}</strong>
              <span>Source files analyzed</span>
            </div>

            <div className="stat-card">
              <Database />
              <h3>Code Chunks</h3>
              <strong>{indexStats?.chunks_indexed ?? 0}</strong>
              <span>Stored embeddings</span>
            </div>

            <div className="stat-card">
              <MessageSquare />
              <h3>AI Questions</h3>
              <strong>{questionCount}</strong>
              <span>Questions answered</span>
            </div>
          </div>
          {repoName && (
  <AssistantPanel
    repoName={repoName}
    onQuestionAsked={() => setQuestionCount((count) => count + 1)}
  />
)}
          <section className="bottom-panel">
            <h3>Ready to explore your code?</h3>
            <p>
              Connect a GitHub repository to begin your
              AI-powered codebase analysis.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}


export default App;
