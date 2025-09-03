import React, { forwardRef } from 'react';

interface NodeAttributesPanelProps {
  isOpen: boolean;
  onClose: () => void;
  attributes?: Record<string, any>;
  nodeName: string;
}

const NodeAttributesPanel = forwardRef<HTMLDivElement, NodeAttributesPanelProps>(({ 
  isOpen, 
  onClose, 
  attributes, 
  nodeName 
}, ref) => {
  if (!attributes || Object.keys(attributes).length === 0) {
    return null;
  }

  const renderValue = (value: any): React.ReactNode => {
    if (typeof value === 'object' && value !== null) {
      if (Array.isArray(value)) {
        return (
          <div className="array-value">
            {value.map((item, index) => (
              <div key={index} className="array-item">
                {typeof item === 'object' ? (
                  <div className="nested-object">
                    {Object.entries(item).map(([key, val]) => (
                      <div key={key} className="nested-item">
                        <span className="nested-key">{key}:</span>
                        <span className="nested-value">{String(val)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <span>{String(item)}</span>
                )}
              </div>
            ))}
          </div>
        );
      } else {
        return (
          <div className="object-value">
            {Object.entries(value).map(([key, val]) => (
              <div key={key} className="object-item">
                <span className="object-key">{key}:</span>
                <span className="object-value">{String(val)}</span>
              </div>
            ))}
          </div>
        );
      }
    }
    return <span className="simple-value">{String(value)}</span>;
  };

  return (
    <div ref={ref} className={`attributes-sliding-panel ${isOpen ? 'open' : ''}`}>
      <div className="panel-header">
        <h3>Node Attributes</h3>
        <button className="close-button" onClick={onClose}>
          ×
        </button>
      </div>
      
      <div className="panel-content">
        <div className="node-info">
          <h4>{nodeName}</h4>
          <p className="node-type">Type: {attributes.type || 'Unknown'}</p>
        </div>
        
        <div className="attributes-section">
          <h5>Attributes ({Object.keys(attributes).length})</h5>
          <div className="attributes-list">
            {Object.entries(attributes).map(([key, value]) => (
              <div key={key} className="attribute-item">
                <div className="attribute-key">{key}</div>
                <div className="attribute-value">
                  {renderValue(value)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
});

NodeAttributesPanel.displayName = 'NodeAttributesPanel';

export default NodeAttributesPanel;
