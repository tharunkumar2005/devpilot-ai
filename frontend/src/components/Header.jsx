
import { Bell, Search, Sparkles } from "lucide-react";

function Header() {
  return (
    <header className="header">
      <div>
        <h2>Overview</h2>
        <p>Understand your codebase with AI.</p>
      </div>

      <div className="header-actions">
        <button className="icon-button">
          <Search size={19} />
        </button>

        <button className="icon-button">
          <Bell size={19} />
        </button>

        <div className="ai-status">
          <Sparkles size={16} />
          AI Engine Ready
        </div>
      </div>
    </header>
  );
}

export default Header;
