
import { useEffect, useState } from "react";

import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";

import { fetchArchitecture } from "../services/api";

function ArchitectureGraph({ repoUrl }) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [stats, setStats] = useState(null);

  useEffect(() => {
    async function loadArchitecture() {
      if (!repoUrl) return;

      try {
        setLoading(true);
        setError("");

        const data = await fetchArchitecture(repoUrl);

        const graphNodes = data.architecture.nodes.map(
          (node, index) => ({
            id: node.id,
            position: {
              x: 100 + (index % 3) * 260,
              y: 100 + Math.floor(index / 3) * 160
            },
            data: {
              label: node.label
            },
            style: {
              background: "#1e293b",
              color: "#ffffff",
              border: "1px solid #6366f1",
              borderRadius: "10px",
              padding: "14px",
              width: 190
            }
          })
        );

        const graphEdges = data.architecture.edges.map(
          (edge, index) => ({
            id: `edge-${index}`,
            source: edge.source,
            target: edge.target,
            animated: true,
            style: {
              stroke: "#818cf8",
              strokeWidth: 2
            }
          })
        );

        setNodes(graphNodes);
        setEdges(graphEdges);

        setStats({
          fileCount: data.file_count,
          dependencyCount: data.dependency_count
        });

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadArchitecture();
  }, [repoUrl, setNodes, setEdges]);

  if (loading) {
    return <p>Analyzing repository architecture...</p>;
  }

  if (error) {
    return <p className="error-message">{error}</p>;
  }

  return (
    <section className="architecture-panel">

      <div className="architecture-heading">
        <h2>Codebase Architecture</h2>

        {stats && (
          <div className="architecture-stats">
            <span>{stats.fileCount} Files</span>
            <span>{stats.dependencyCount} Dependencies</span>
          </div>
        )}
      </div>

      <div className="architecture-graph">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          fitView
        >
          <Background />
          <Controls />
          <MiniMap />
        </ReactFlow>
      </div>

    </section>
  );
}

export default ArchitectureGraph;
