import { MarkerType } from "reactflow";

export interface NodeData {
  displayName: string;
  type: string;
  children?: NodeData[];
  attributes?: Record<string, any>;
}

export interface FlowNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: { 
    label: string; 
    nodeType: string;
    attributes?: Record<string, any>;
  };
}

export interface FlowEdge {
  id: string;
  source: string;
  target: string;
  type: string;
  markerEnd?: {
    type: MarkerType;
  };
  style?: {
    strokeWidth?: number;
  };
}

export interface GraphData {
  graphs: NodeData[];
}
