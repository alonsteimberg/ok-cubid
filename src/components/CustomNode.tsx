import React from 'react';
import { Handle, Position, NodeProps } from 'reactflow';

interface CustomNodeData {
  label: string;
  nodeType: string;
  attributes?: Record<string, any>;
}

interface CustomNodeProps extends NodeProps<CustomNodeData> {
  onNodeHover?: (nodeId: string, nodeName: string, attributes?: Record<string, any>) => void;
  onNodeLeave?: () => void;
  hasParent?: boolean;
  hasChildren?: boolean;
}

const CustomNode: React.FC<CustomNodeProps> = ({ data, id, onNodeHover, onNodeLeave, hasParent = true, hasChildren = true }) => {
  const { label, nodeType, attributes } = data;
  
  // Map of node types to image paths
  const typeImageMap: Record<string, string> = {
    kafka: '/types-pics/kafka.png',
    globalFilter: '/types-pics/globalFilter.png',
    filter: '/types-pics/filter.png'
    // Add more mappings as needed
  };

  const hasImage = typeImageMap[nodeType];
  
  const handleMouseEnter = () => {
    if (onNodeHover) {
      onNodeHover(id, label, attributes);
    }
  };
  
  const handleMouseLeave = () => {
    if (onNodeLeave) {
      onNodeLeave();
    }
  };
  
  return (
    <div 
      className="custom-node"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Only show top handle if node has a parent */}
      {hasParent && <Handle type="target" position={Position.Top} />}
      
      <div className="node-content">
        {hasImage ? (
          <div className="image-node">
            <img 
              src={typeImageMap[nodeType]} 
              alt={nodeType}
              style={{ width: '60px', height: '60px', objectFit: 'contain' }}
            />
            <div className="node-label">{label}</div>
          </div>
        ) : (
          <div className="default-node">
            <div className="node-icon">{nodeType.charAt(0).toUpperCase()}</div>
            <div className="node-label">{label}</div>
          </div>
        )}
      </div>
      
      {/* Only show bottom handle if node has children */}
      {hasChildren && <Handle type="source" position={Position.Bottom} />}
    </div>
  );
};

export default CustomNode;
