
import { useState } from "react";
import {
  Send,
  Sparkles,
  User,
  FileCode,
  LoaderCircle,
  Copy,
  Check,
  ExternalLink
} from "lucide-react";

import { askRepository } from "../services/api";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

function AssistantPanel({ repoName, onQuestionAsked }) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedCode, setCopiedCode] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
async function handleCopy(code, id) {
  try {
    await navigator.clipboard.writeText(code);
    setCopiedCode(id);

    setTimeout(() => {
      setCopiedCode(null);
    }, 2000);
  } catch {
    setError("Unable to copy code.");
  }
}

function handleClearChat() {
  setMessages([]);
  setChatHistory([]);
  setError("");
  setQuestion("");
}

async function handleAsk(e) {
  e.preventDefault();

  if (!question.trim() || loading) return;

  const userQuestion = question.trim();

  const updatedHistory = [
    ...chatHistory,
    { role: "user", content: userQuestion }
  ];

  setMessages((previous) => [
    ...previous,
    { role: "user", content: userQuestion }
  ]);

  setQuestion("");
  setError("");
  setLoading(true);

  try {
    const result = await askRepository(
      repoName,
      userQuestion,
      chatHistory
    );

    const assistantMessage = {
      role: "assistant",
      content: result.answer,
      sources: result.sources || []
    };

    setMessages((previous) => [
      ...previous,
      assistantMessage
    ]);

    setChatHistory([
      ...updatedHistory,
      {
        role: "assistant",
        content: result.answer
      }
    ]);

    onQuestionAsked();
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
}


  return (
    <section className="assistant-panel">
      <div className="assistant-heading">
        <div>
          <div className="assistant-title">
            <Sparkles size={20} />
            <h2>DevPilot AI Assistant</h2>
          </div>
          <p>Ask questions about your indexed repository.</p>
        </div>

        <div className="assistant-header-actions">
  <button
    className="clear-chat-button"
    onClick={handleClearChat}
    disabled={messages.length === 0 || loading}
    type="button"
  >
    Clear Chat
  </button>

  <span className="assistant-badge">
    AI Powered
  </span>
</div>
      </div>

      <div className="chat-messages">
        {messages.length === 0 && (
          <div className="chat-empty">
            <Sparkles size={32} />
            <h3>Let's understand your codebase</h3>
            <p>Try asking about your project's architecture or functions.</p>
          </div>
        )}

        {messages.map((message, index) => (
          <div
            className={`chat-message ${message.role}`}
            key={index}
          >
            <div className="message-icon">
              {message.role === "user" ? (
                <User size={17} />
              ) : (
                <Sparkles size={17} />
              )}
            </div>

            <div className="message-content">
              <strong>
                {message.role === "user" ? "You" : "DevPilot AI"}
              </strong>

              <div className="markdown-content">
  
<div className="markdown-content">
  
<ReactMarkdown
  remarkPlugins={[remarkGfm]}
  components={{
    pre({ children }) {
      const codeElement = children?.props;
      const className = codeElement?.className || "";
      const match = /language-(\w+)/.exec(className);
      const code = String(codeElement?.children || "").replace(/\n$/, "");
      const codeId = `${index}-${code}`;

      return (
        <div className="code-block-wrapper">
          <button
            className="copy-code-button"
            type="button"
            onClick={() => handleCopy(code, codeId)}
          >
            {copiedCode === codeId ? (
              <>
                <Check size={14} />
                Copied!
              </>
            ) : (
              <>
                <Copy size={14} />
                Copy
              </>
            )}
          </button>

          <SyntaxHighlighter
            style={oneDark}
            language={match?.[1] || "text"}
            PreTag="div"
          >
            {code}
          </SyntaxHighlighter>
        </div>
      );
    }
  }}
>
  {message.content}
</ReactMarkdown>

</div>

</div>

              {message.sources?.length > 0 && (
                <div className="message-sources">
                  <strong>Sources</strong>

                  {message.sources.map((source) => {
  const githubUrl =
    `https://github.com/${repoName}/blob/HEAD/${source
      .split("/")
      .map(encodeURIComponent)
      .join("/")}`;

  return (
    <a
      key={source}
      href={githubUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="source-link"
      title={`Open ${source} on GitHub`}
    >
      <FileCode size={14} />
      <span>{source}</span>
      <ExternalLink size={13} />
    </a>
  );
})}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="loading-message">
            <LoaderCircle className="spinner" size={18} />
            DevPilot is analyzing your code...
          </div>
        )}
      </div>

      {error && <p className="error-message">{error}</p>}

      <form className="chat-input" onSubmit={handleAsk}>
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask anything about your codebase..."
          disabled={loading}
        />

        <button
          type="submit"
          disabled={loading || !question.trim()}
        >
          <Send size={18} />
        </button>
      </form>
    </section>
  );
}

export default AssistantPanel;
