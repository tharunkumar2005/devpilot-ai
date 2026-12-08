
import {
  LayoutDashboard,
  GitBranch,
  MessageSquare,
  FolderCode,
  Settings,
  Code2
} from "lucide-react";

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Code2 size={24} />
        </div>
        <div>
          <h2>DevPilot</h2>
          <span>AI Code Intelligence</span>
        </div>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-label">WORKSPACE</p>

        <a className="nav-item active">
          <LayoutDashboard size={18} />
          Overview
        </a>

        <a className="nav-item">
          <GitBranch size={18} />
          Repository
        </a>

        <a className="nav-item">
          <MessageSquare size={18} />
          AI Assistant
        </a>

        <a className="nav-item">
          <FolderCode size={18} />
          Code Explorer
        </a>
      </div>

      <div className="sidebar-bottom">
        <a className="nav-item">
          <Settings size={18} />
          Settings
        </a>

        <div className="user-profile">
          <div className="avatar">T</div>
          <div>
            <strong>Developer</strong>
            <span>Personal Workspace</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
