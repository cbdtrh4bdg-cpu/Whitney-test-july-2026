import { useMemo } from "react";
import CytoscapeComponent from "react-cytoscapejs";
import type { Core, ElementDefinition } from "cytoscape";
import type { Dataset } from "../types";

interface Props {
  dataset: Dataset;
  heldIds: Set<string>;
  reachableIds: Set<string>;
  /** Status ids on the currently highlighted cascade path (from a recommendation). */
  highlightIds: Set<string>;
  onToggleHeld: (statusId: string) => void;
}

const CATEGORY_COLOR: Record<string, string> = {
  airline: "#3b82f6", // blue
  hotel: "#8b5cf6", // violet
  car: "#10b981", // green
};

function buildElements(
  dataset: Dataset,
  heldIds: Set<string>,
  reachableIds: Set<string>,
  highlightIds: Set<string>
): ElementDefinition[] {
  const programName = new Map(dataset.programs.map((p) => [p.id, p.name]));
  const category = new Map(dataset.programs.map((p) => [p.id, p.category]));

  const nodes: ElementDefinition[] = dataset.statuses.map((s) => {
    const classes: string[] = [];
    if (heldIds.has(s.id)) classes.push("held");
    else if (reachableIds.has(s.id)) classes.push("reachable");
    else classes.push("dim");
    if (highlightIds.has(s.id)) classes.push("highlight");
    return {
      data: {
        id: s.id,
        label: `${programName.get(s.programId) ?? ""}\n${s.name}`,
        color: CATEGORY_COLOR[category.get(s.programId) ?? "airline"],
        tier: s.tier,
      },
      classes: classes.join(" "),
    };
  });

  const statusIds = new Set(dataset.statuses.map((s) => s.id));
  const edges: ElementDefinition[] = dataset.matches
    .filter((m) => statusIds.has(m.from) && statusIds.has(m.to))
    .map((m, i) => {
      const onPath =
        highlightIds.has(m.from) && highlightIds.has(m.to) ? "onpath" : "";
      return {
        data: {
          id: `e${i}-${m.from}-${m.to}`,
          source: m.from,
          target: m.to,
          effort: m.effort,
        },
        classes: onPath,
      };
    });

  return [...nodes, ...edges];
}

// `style`-keyed stylesheet entries are valid at runtime; typed loosely since
// @types/cytoscape's exported Stylesheet union is awkward to satisfy here.
const stylesheet: any[] = [
  {
    selector: "node",
    style: {
      label: "data(label)",
      "text-wrap": "wrap",
      "text-valign": "center",
      "text-halign": "center",
      "font-size": 8,
      color: "#0f172a",
      "background-color": "data(color)",
      width: "mapData(tier, 1, 5, 26, 60)",
      height: "mapData(tier, 1, 5, 26, 60)",
      "border-width": 2,
      "border-color": "#ffffff",
      opacity: 1,
    },
  },
  {
    selector: "node.dim",
    style: { opacity: 0.35 },
  },
  {
    selector: "node.held",
    style: {
      "border-width": 4,
      "border-color": "#f59e0b",
      "font-weight": "bold",
    },
  },
  {
    selector: "node.reachable",
    style: {
      "border-width": 3,
      "border-color": "#0ea5e9",
    },
  },
  {
    selector: "node.highlight",
    style: {
      "border-width": 5,
      "border-color": "#ef4444",
      opacity: 1,
    },
  },
  {
    selector: "edge",
    style: {
      width: 1.5,
      "line-color": "#cbd5e1",
      "target-arrow-color": "#cbd5e1",
      "target-arrow-shape": "triangle",
      "curve-style": "bezier",
      "arrow-scale": 0.9,
      opacity: 0.5,
    },
  },
  {
    selector: "edge.onpath",
    style: {
      width: 3,
      "line-color": "#ef4444",
      "target-arrow-color": "#ef4444",
      opacity: 1,
    },
  },
];

export default function GraphCanvas({
  dataset,
  heldIds,
  reachableIds,
  highlightIds,
  onToggleHeld,
}: Props) {
  const elements = useMemo(
    () => buildElements(dataset, heldIds, reachableIds, highlightIds),
    [dataset, heldIds, reachableIds, highlightIds]
  );

  return (
    <CytoscapeComponent
      elements={elements}
      stylesheet={stylesheet}
      style={{ width: "100%", height: "100%" }}
      layout={{ name: "cose", animate: false, padding: 30, nodeRepulsion: 8000 } as any}
      cy={(cy: Core) => {
        cy.removeListener("tap");
        cy.on("tap", "node", (evt) => onToggleHeld(evt.target.id()));
      }}
    />
  );
}
