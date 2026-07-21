declare module "react-cytoscapejs" {
  import type { Component } from "react";
  import type { Core, ElementDefinition, LayoutOptions, StylesheetCSS } from "cytoscape";

  export interface CytoscapeComponentProps {
    elements: ElementDefinition[];
    stylesheet?: StylesheetCSS[] | any[];
    style?: React.CSSProperties;
    layout?: LayoutOptions | Record<string, unknown>;
    cy?: (cy: Core) => void;
    className?: string;
    zoom?: number;
    pan?: { x: number; y: number };
  }

  export default class CytoscapeComponent extends Component<CytoscapeComponentProps> {}
}
