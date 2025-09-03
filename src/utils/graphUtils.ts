import { NodeData, FlowNode, FlowEdge } from '../types';
import { MarkerType } from 'reactflow';

let nodeIdCounter = 0;
let edgeIdCounter = 0;

// Calculate the required width for a subtree
const calculateSubtreeWidth = (node: NodeData, minSpacing: number = 120): number => {
  if (!node.children || node.children.length === 0) {
    return minSpacing; // Minimum width for leaf nodes
  }
  
  // Calculate total width needed by all children
  const childrenWidth = node.children.reduce((total, child) => {
    return total + calculateSubtreeWidth(child, minSpacing);
  }, 0);
  
  // Add spacing between children
  const spacing = (node.children.length - 1) * minSpacing;
  
  return Math.max(childrenWidth + spacing, minSpacing);
};

// Get all nodes at a specific level
const getNodesAtLevel = (nodes: NodeData[], targetLevel: number, currentLevel: number = 0): NodeData[] => {
  if (currentLevel === targetLevel) {
    return nodes;
  }
  
  const levelNodes: NodeData[] = [];
  nodes.forEach(node => {
    if (node.children) {
      levelNodes.push(...getNodesAtLevel(node.children, targetLevel, currentLevel + 1));
    }
  });
  
  return levelNodes;
};

// Calculate total width needed for a specific level
const calculateLevelWidth = (nodes: NodeData[], level: number, minSpacing: number = 120): number => {
  const levelNodes = getNodesAtLevel(nodes, level);
  if (levelNodes.length === 0) return 0;
  
  const totalWidth = levelNodes.reduce((total, node) => {
    return total + calculateSubtreeWidth(node, minSpacing);
  }, 0);
  
  // Add spacing between nodes at this level
  const spacing = (levelNodes.length - 1) * minSpacing;
  
  return totalWidth + spacing;
};

export const convertToFlowElements = (
  nodeData: NodeData | NodeData[],
  startX: number = 0,
  startY: number = 0,
  level: number = 0
): { nodes: FlowNode[]; edges: FlowEdge[] } => {
  const nodes: FlowNode[] = [];
  const edges: FlowEdge[] = [];
  
  // Handle both single node and array of nodes
  const nodesToProcess = Array.isArray(nodeData) ? nodeData : [nodeData];
  
  // Calculate the maximum depth of the tree
  const getMaxDepth = (nodes: NodeData[], currentDepth: number = 0): number => {
    let maxDepth = currentDepth;
    nodes.forEach(node => {
      if (node.children && node.children.length > 0) {
        maxDepth = Math.max(maxDepth, getMaxDepth(node.children, currentDepth + 1));
      }
    });
    return maxDepth;
  };
  
  const maxDepth = getMaxDepth(nodesToProcess);

  const minSpacing = 120; // Reduced from 200 to 120
  const rootSpacing = 200; // Reduced from 400 to 200

  // Precompute subtree widths for each root to place them without overlap
  const rootSubtreeWidths = nodesToProcess.map(root => calculateSubtreeWidth(root, minSpacing));

  // Cumulative X starts from startX; each root is centered in its allocated width
  let cumulativeStartX = startX;
  
  const processNode = (
    node: NodeData,
    x: number,
    y: number,
    parentId?: string,
    currentLevel: number = 0
  ): { nodeId: string; subtreeWidth: number; subtreeStartX: number } => {
    const nodeId = `node-${nodeIdCounter++}`;
    
    // Create the node
    nodes.push({
      id: nodeId,
      type: 'customNode',
      position: { x, y },
      data: {
        label: node.displayName,
        nodeType: node.type,
        attributes: node.attributes
      }
    });
    
    // Create edge from parent if exists
    if (parentId) {
      edges.push({
        id: `edge-${edgeIdCounter++}`,
        source: parentId,
        target: nodeId,
        type: 'smoothstep',
        markerEnd: {
          type: MarkerType.ArrowClosed,
        },
        style: {
          strokeWidth: 2,
        }
      });
    }
    
    // Process children with proper centering
    if (node.children && node.children.length > 0) {
      const nextLevel = currentLevel + 1;
      
      // Calculate the total width needed by all children
      const childrenSubtreeWidths = node.children.map(child => calculateSubtreeWidth(child, minSpacing));
      const totalChildrenWidth = childrenSubtreeWidths.reduce((total, width) => total + width, 0);
      const totalSpacing = (node.children.length - 1) * minSpacing;
      const totalWidth = totalChildrenWidth + totalSpacing;
      
      // Position children first, then adjust parent position to be centered over them
      let currentX = x - totalWidth / 2;
      const childResults: { nodeId: string; subtreeWidth: number; subtreeStartX: number }[] = [];
      const childPositions: number[] = [];
      
      node.children.forEach((child) => {
        const childSubtreeWidth = calculateSubtreeWidth(child, minSpacing);
        const childX = currentX + childSubtreeWidth / 2;
        const childY = y + 200; // Reduced vertical spacing from 250 to 200
        
        childPositions.push(childX);
        const childResult = processNode(child, childX, childY, nodeId, nextLevel);
        childResults.push(childResult);
        
        // Move to next child position
        currentX += childSubtreeWidth + minSpacing;
      });
      
      // Calculate the true center of all children
      const childrenCenterX = (Math.min(...childPositions) + Math.max(...childPositions)) / 2;
      
      // Update the parent node position to be centered over its children
      const parentNode = nodes.find(n => n.id === nodeId);
      if (parentNode) {
        parentNode.position.x = childrenCenterX;
      }
      
      // Return information about this subtree
      return {
        nodeId,
        subtreeWidth: totalWidth,
        subtreeStartX: x - totalWidth / 2
      };
    }
    
    // Leaf node - return its width
    return {
      nodeId,
      subtreeWidth: minSpacing, // Minimum width for leaf nodes
      subtreeStartX: x - minSpacing / 2
    };
  };

  // Place each root based on its subtree width, so they consider each other
  nodesToProcess.forEach((rootNode, index) => {
    const rootWidth = rootSubtreeWidths[index];
    const rootCenterX = cumulativeStartX + rootWidth / 2;

    processNode(rootNode, rootCenterX, startY, undefined, 0);

    // advance cumulative start position for next root graph
    cumulativeStartX += rootWidth + rootSpacing;
  });
  
  return { nodes, edges };
};

export const resetCounters = () => {
  nodeIdCounter = 0;
  edgeIdCounter = 0;
};
