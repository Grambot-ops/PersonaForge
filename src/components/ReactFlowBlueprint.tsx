import React, { useEffect, useId, useMemo, useState } from "react";
import {
  ReactFlow,
  Controls,
  Background,
  Handle,
  Position,
  Node,
  Edge,
  useNodesState,
  useEdgesState,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

// ── CUSTOM NODE COMPONENTS ───────────────────────────────────────

export type CloudNodeCategory =
  | "ai"
  | "k8s"
  | "aws"
  | "azure"
  | "storage"
  | "security"
  | "monitor"
  | "external"
  | "edge"
  | "app";

export interface CloudNodeData {
  label: string;
  subLabel?: string;
  category: CloudNodeCategory;
  status?: boolean;
  reducedMotion?: boolean;
}

const CATEGORY_STYLES: Record<
  CloudNodeCategory,
  { border: string; badge: string; tag: string }
> = {
  ai: {
    border: "border-primary/45 dark:border-primary/40",
    badge:
      "bg-primary/10 text-primary border border-primary/25 dark:bg-primary/15 dark:border-primary/30",
    tag: "AI",
  },
  azure: {
    border: "border-sky-600/40 dark:border-sky-400/35",
    badge:
      "bg-sky-600/10 text-sky-700 border border-sky-600/25 dark:bg-sky-400/10 dark:text-sky-300 dark:border-sky-400/30",
    tag: "AZ",
  },
  k8s: {
    border: "border-indigo-600/40 dark:border-indigo-400/35",
    badge:
      "bg-indigo-600/10 text-indigo-700 border border-indigo-600/25 dark:bg-indigo-400/10 dark:text-indigo-300 dark:border-indigo-400/30",
    tag: "OPS",
  },
  aws: {
    border: "border-amber-600/40 dark:border-amber-400/35",
    badge:
      "bg-amber-600/10 text-amber-800 border border-amber-600/25 dark:bg-amber-400/10 dark:text-amber-300 dark:border-amber-400/30",
    tag: "AWS",
  },
  storage: {
    border: "border-emerald-600/40 dark:border-emerald-400/35",
    badge:
      "bg-emerald-600/10 text-emerald-800 border border-emerald-600/25 dark:bg-emerald-400/10 dark:text-emerald-300 dark:border-emerald-400/30",
    tag: "DATA",
  },
  security: {
    border: "border-rose-600/40 dark:border-rose-400/35",
    badge:
      "bg-rose-600/10 text-rose-700 border border-rose-600/25 dark:bg-rose-400/10 dark:text-rose-300 dark:border-rose-400/30",
    tag: "SEC",
  },
  monitor: {
    border: "border-violet-600/40 dark:border-violet-400/35",
    badge:
      "bg-violet-600/10 text-violet-800 border border-violet-600/25 dark:bg-violet-400/10 dark:text-violet-300 dark:border-violet-400/30",
    tag: "OBS",
  },
  external: {
    border: "border-accent/45 dark:border-accent/40",
    badge:
      "bg-accent/10 text-accent border border-accent/25 dark:bg-accent/12 dark:border-accent/30",
    tag: "EXT",
  },
  edge: {
    border: "border-amber-600/40 dark:border-amber-400/35",
    badge:
      "bg-amber-600/10 text-amber-800 border border-amber-600/25 dark:bg-amber-400/10 dark:text-amber-300 dark:border-amber-400/30",
    tag: "EDGE",
  },
  app: {
    border: "border-primary/40 dark:border-primary/35",
    badge:
      "bg-primary/10 text-primary border border-primary/25 dark:bg-primary/12 dark:border-primary/30",
    tag: "SVC",
  },
};

export const CustomCloudNode: React.FC<{ data: CloudNodeData }> = ({ data }) => {
  const style = CATEGORY_STYLES[data.category] ?? {
    border: "border-[var(--border-subtle,var(--border-muted))]",
    badge: "bg-surface-raised text-muted border border-border-muted/40",
    tag: "SYS",
  };

  return (
    <div
      className={`px-3.5 py-2.5 bg-surface border rounded-lg flex items-center gap-3 min-w-[220px] max-w-[330px] relative ${style.border}`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!bg-border-muted !border-0 !w-1.5 !h-1.5"
      />
      <div
        className={`font-mono text-[9px] font-bold tracking-wider uppercase flex items-center justify-center w-9 h-7 rounded-md shrink-0 ${style.badge}`}
        aria-hidden="true"
      >
        {style.tag}
      </div>
      <div className="flex flex-col text-left min-w-0">
        <span className="font-mono text-[11px] font-semibold text-foreground leading-snug break-words">
          {data.label}
        </span>
        {data.subLabel && (
          <span className="font-sans text-[10px] text-muted font-normal mt-0.5 leading-snug break-words">
            {data.subLabel}
          </span>
        )}
      </div>
      {data.status && (
        <span
          className="absolute top-2 right-2 flex h-1.5 w-1.5"
          aria-hidden="true"
        >
          {!data.reducedMotion && (
            <span className="animate-ping motion-reduce:animate-none absolute inline-flex h-full w-full rounded-full bg-accent opacity-70" />
          )}
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-accent" />
        </span>
      )}
      <Handle
        type="source"
        position={Position.Right}
        className="!bg-border-muted !border-0 !w-1.5 !h-1.5"
      />
    </div>
  );
};

// Custom group background component (crisp 1px hairline architectural frame)
export const CustomGroupNode: React.FC<{ data: { label: string } }> = ({
  data,
}) => {
  return (
    <div className="w-full h-full border border-dashed border-primary/30 dark:border-primary/25 bg-surface/35 dark:bg-surface/25 rounded-xl p-4 flex flex-col justify-start relative select-none">
      <div className="font-mono text-[10px] font-semibold text-foreground/90 uppercase tracking-[0.12em] absolute -top-3 left-4 px-2.5 py-0.5 bg-background border border-primary/30 dark:border-primary/25 rounded">
        {data.label}
      </div>
    </div>
  );
};

// ── COMPONENT DEFINITION ─────────────────────────────────────────

const nodeTypes = {
  cloudNode: CustomCloudNode,
  customGroup: CustomGroupNode,
};

interface ReactFlowBlueprintProps {
  nodes: Node[];
  edges: Edge[];
  preview?: boolean;
  diagramId?: string | number;
}

const ReactFlowBlueprint: React.FC<ReactFlowBlueprintProps> = ({
  nodes: propNodes,
  edges: propEdges,
  preview = false,
  diagramId,
}) => {
  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const flowId =
    diagramId !== undefined
      ? `rf-${diagramId}-${preview ? "card" : "modal"}-${reactId}`
      : `rf-${preview ? "card" : "modal"}-${reactId}`;

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(
    () => {
      if (typeof window === "undefined" || !window.matchMedia) return false;
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    },
  );

  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof document === "undefined") return "dark";
    return document.documentElement.classList.contains("dark")
      ? "dark"
      : "light";
  });

  // Track prefers-reduced-motion reactively
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };
    setPrefersReducedMotion(mq.matches);
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  const computedNodes = useMemo(
    () =>
      propNodes.map((node) =>
        node.type === "cloudNode"
          ? {
              ...node,
              data: {
                ...node.data,
                reducedMotion: prefersReducedMotion,
              },
            }
          : node,
      ),
    [propNodes, prefersReducedMotion],
  );

  const computedEdges = useMemo(
    () =>
      propEdges.map((edge) => ({
        ...edge,
        animated: prefersReducedMotion ? false : edge.animated,
        labelStyle: {
          fontFamily: "var(--font-mono)",
          fontSize: 10,
          fontWeight: 600,
          fill: theme === "dark" ? "#e2e8f0" : "#1e1b2e",
        },
        labelBgStyle: {
          fill: theme === "dark" ? "#12101a" : "#f8f7fc",
          fillOpacity: 0.92,
          stroke:
            theme === "dark"
              ? "rgba(191, 148, 255, 0.22)"
              : "rgba(109, 40, 217, 0.2)",
          strokeWidth: 1,
        },
        labelBgPadding: [6, 3] as [number, number],
        labelBgBorderRadius: 4,
      })),
    [propEdges, prefersReducedMotion, theme],
  );

  const [nodes, setNodes] = useNodesState(computedNodes);
  const [edges, setEdges] = useEdgesState(computedEdges);

  // Sync internal state when props, theme, or reduced-motion preference change
  useEffect(() => {
    setNodes(computedNodes);
    setEdges(computedEdges);
  }, [computedNodes, computedEdges, setNodes, setEdges]);

  // Sync theme status reactively from document root class list
  useEffect(() => {
    const observer = new MutationObserver(() => {
      const isDark = document.documentElement.classList.contains("dark");
      setTheme(isDark ? "dark" : "light");
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={`w-full h-full bg-background relative ${preview ? "pointer-events-none select-none" : ""}`}
      aria-hidden={preview ? true : undefined}
      // Previews are decorative thumbnails: remove them from the tab order too.
      inert={preview || undefined}
    >
      <ReactFlow
        id={flowId}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: preview ? 0.14 : 0.22 }}
        colorMode={theme}
        minZoom={preview ? 0.1 : 0.2}
        maxZoom={1.5}
        panOnDrag={!preview}
        zoomOnScroll={!preview}
        zoomOnPinch={!preview}
        nodesDraggable={false}
        nodesFocusable={!preview}
        edgesFocusable={!preview}
        nodesConnectable={false}
        elementsSelectable={false}
        proOptions={{ hideAttribution: true }}
      >
        {!preview && (
          <Controls
            showInteractive={false}
            className="bg-surface border border-[var(--border-subtle,var(--border-muted))] rounded-lg text-foreground font-mono"
          />
        )}
        <Background
          color={theme === "dark" ? "#a78bfa" : "#6d28d9"}
          gap={24}
          size={1}
          className={preview ? "opacity-[0.07]" : "opacity-[0.12]"}
        />
      </ReactFlow>
    </div>
  );
};

export default ReactFlowBlueprint;
