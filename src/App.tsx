import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import ReactFlow, {
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  EdgeTypes,
  NodeTypes,
  ReactFlowProvider,
} from 'reactflow';
import 'reactflow/dist/style.css';

import CustomNode from './components/CustomNode';
import NodeAttributesPanel from './components/NodeAttributesPanel';
import { convertToFlowElements, resetCounters } from './utils/graphUtils';
import { NodeData } from './types';
import './App.css';

const edgeTypes: EdgeTypes = {};

function App() {
  const [inputJson, setInputJson] = useState<string>('');
  const [urlInput, setUrlInput] = useState<string>('');
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesState] = useEdgesState([]);
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);

  const [isAttributesPanelOpen, setIsAttributesPanelOpen] = useState<boolean>(false);
  const [selectedNodeAttributes, setSelectedNodeAttributes] = useState<Record<string, any> | undefined>(undefined);
  const [selectedNodeName, setSelectedNodeName] = useState<string>('');

  const attributesPanelRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<HTMLDivElement>(null);

  // Toggle dark mode
  const toggleDarkMode = useCallback(() => {
    setIsDarkMode(prev => !prev);
  }, []);

  // Apply dark mode class to body
  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [isDarkMode]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const handleInputChange = useCallback((event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputJson(event.target.value);
    setError('');
  }, []);

  const handleUrlChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setUrlInput(event.target.value);
    setError('');
  }, []);

  const handleVisualize = useCallback(() => {
    try {
      resetCounters();
      const parsedData = JSON.parse(inputJson);
      const { nodes: newNodes, edges: newEdges } = convertToFlowElements(parsedData);
      setNodes(newNodes);
      setEdges(newEdges);
      setError('');
    } catch (err) {
      setError('Invalid JSON format. Please check your input.');
    }
  }, [inputJson, setNodes, setEdges]);

  const handleLoadFromUrl = useCallback(async () => {
    if (!urlInput.trim()) {
      setError('Please enter a URL');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(urlInput);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      resetCounters();
      const { nodes: newNodes, edges: newEdges } = convertToFlowElements(data);
      setNodes(newNodes);
      setEdges(newEdges);
      setInputJson(JSON.stringify(data, null, 2));
    } catch (err) {
      setError(`Failed to load data: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  }, [urlInput, setNodes, setEdges]);

  const loadExample = useCallback(() => {
    const exampleData = [
      {
        "displayName": "kafka-source",
        "type": "kafka",
        "children": [
          {
            "displayName": "my-global-filter",
            "type": "globalFilter",
            "attributes": {
                "filters": [
                    {
                        "name": "first filter",
                        "expression": "key = value"
                    },
                    {
                        "name": "second filter",
                        "expression": "key = value"
                    }
                ]
            },
            "children": [
              {
                "displayName": "kafka-output",
                "type": "kafka"
              }
            ]
          },
          {
            "displayName": "your-global-filter",
            "type": "globalFilter"
          }
        ]
      },{
        "displayName": "kafka-source-2",
        "type": "kafka",
        "children": [
          {
            "displayName": "my-global-filter-2",
            "type": "globalFilter",
            "children": [
              {
                "displayName": "kafka-output-2",
                "type": "kafka"
              }
            ]
          },
          {
            "displayName": "your-global-filter-2",
            "type": "globalFilter"
          }
        ]
      }
    ];
    setInputJson(JSON.stringify(exampleData, null, 2));
    resetCounters();
    const { nodes: newNodes, edges: newEdges } = convertToFlowElements(exampleData);
    setNodes(newNodes);
    setEdges(newEdges);
    setError('');
  }, [setNodes, setEdges]);

  const clearGraph = useCallback(() => {
    setNodes([]);
    setEdges([]);
    setInputJson('');
    setUrlInput('');
    setError('');
    setIsAttributesPanelOpen(false);
    setSelectedNodeAttributes(undefined);
    setSelectedNodeName('');
  }, [setNodes, setEdges]);

  const closeAttributesPanel = useCallback(() => {
    setIsAttributesPanelOpen(false);
    setSelectedNodeAttributes(undefined);
    setSelectedNodeName('');
  }, []);

  const handleNodeHover = useCallback((nodeId: string, nodeName: string, attributes: Record<string, any>) => {
    if (attributes) {
      setSelectedNodeAttributes(attributes);
      setSelectedNodeName(nodeName);
      setIsAttributesPanelOpen(true);
    } else {
      // Immediately close panel if node has no attributes
      closeAttributesPanel();
    }
  }, [closeAttributesPanel]);

  const handleNodeLeave = useCallback(() => {
    // Close panel immediately when leaving a node
    closeAttributesPanel();
  }, [closeAttributesPanel]);

  // Handle clicks on the canvas/background
  const onPaneClick = useCallback(() => {
    // Do nothing on canvas click - panel stays open
  }, []);

  // Handle Escape key press
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isAttributesPanelOpen) {
        closeAttributesPanel();
      }
    };

    if (isAttributesPanelOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAttributesPanelOpen, closeAttributesPanel]);

  // Handle click outside to close panel (for sidebar and other areas)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isAttributesPanelOpen) {
        // Close panel if clicking on the panel itself (but not on the close button)
        if (attributesPanelRef.current && attributesPanelRef.current.contains(event.target as Node)) {
          // Don't close if clicking inside the panel
          return;
        }

        // Close panel if clicking on sidebar or other areas outside the flow
        if (appRef.current && !appRef.current.contains(event.target as Node)) {
          closeAttributesPanel();
        }
      }
    };

    if (isAttributesPanelOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isAttributesPanelOpen, closeAttributesPanel]);

  // Create node types with hover handler - memoized to prevent React Flow warnings
  const nodeTypesWithHandler: NodeTypes = useMemo(() => ({
    customNode: (props: any) => {
      // Check if node has parent (incoming edges)
      const hasParent = edges.some(edge => edge.target === props.id);
      // Check if node has children (outgoing edges)
      const hasChildren = edges.some(edge => edge.source === props.id);
      
      return (
        <CustomNode 
          {...props} 
          onNodeHover={handleNodeHover} 
          onNodeLeave={handleNodeLeave}
          hasParent={hasParent}
          hasChildren={hasChildren}
        />
      );
    },
  }), [handleNodeHover, handleNodeLeave, edges]);

  return (
    <div className={`app ${isDarkMode ? 'dark-mode' : ''}`} ref={appRef}>
      <div className="sidebar">
        <div className="sidebar-header">
          <h1>Node Graph Visualizer</h1>
          <button 
            onClick={toggleDarkMode} 
            className="theme-toggle"
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDarkMode ? '☀️' : '🌙'}
          </button>
        </div>
        
        <div className="input-section">
          <label htmlFor="url-input">Load from URL:</label>
          <div className="url-input-group">
            <input
              id="url-input"
              type="url"
              value={urlInput}
              onChange={handleUrlChange}
              placeholder="https://example.com/data.json"
              className="url-input"
            />
            <button 
              onClick={handleLoadFromUrl} 
              className="btn primary"
              disabled={isLoading}
            >
              {isLoading ? 'Loading...' : 'Load'}
            </button>
          </div>
          
          <label htmlFor="json-input">Or enter Node JSON:</label>
          <textarea
            id="json-input"
            value={inputJson}
            onChange={handleInputChange}
            placeholder="Paste your node JSON here..."
            rows={15}
          />
          
          {error && <div className="error">{error}</div>}
          
          <div className="button-group">
            <button onClick={handleVisualize} className="btn primary">
              Visualize
            </button>
            <button onClick={loadExample} className="btn secondary">
              Load Example
            </button>
            <button onClick={clearGraph} className="btn secondary">
              Clear
            </button>
          </div>
        </div>
        
        <div className="info">
          <h3>Node Properties:</h3>
          <ul>
            <li><strong>displayName</strong>: Text displayed on the node</li>
            <li><strong>type</strong>: Node type (affects appearance)</li>
            <li><strong>children</strong>: Array of child nodes</li>
            <li><strong>attributes</strong>: Additional node properties (hover node to view)</li>
          </ul>
          
          <h3>Supported Types:</h3>
          <ul>
            <li><strong>kafka</strong>: Shows kafka.png image</li>
            <li><strong>globalFilter</strong>: Shows default node with "G" icon</li>
            <li>Other types: Shows default node with first letter</li>
          </ul>
          
          <h3>Features:</h3>
          <ul>
            <li>Multiple graphs support</li>
            <li>URL loading capability</li>
            <li>Node attributes display (hover nodes)</li>
            <li>Read-only visualization</li>
            <li>Dark/Light mode toggle</li>
          </ul>
        </div>
      </div>
      
      <div className="flow-container">
        <ReactFlowProvider>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesState}
            onConnect={onConnect}
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypesWithHandler}
            edgeTypes={edgeTypes}
            fitView
            nodesDraggable={false}
            nodesConnectable={false}
            elementsSelectable={true}
            panOnDrag={true}
            zoomOnScroll={true}
            zoomOnPinch={true}
            zoomOnDoubleClick={false}
          >
            <Controls />
            <Background color={isDarkMode ? "#374151" : "#aaa"} gap={16} />
          </ReactFlow>
        </ReactFlowProvider>
      </div>

      {/* Attributes Sliding Panel */}
      <NodeAttributesPanel
        ref={attributesPanelRef}
        isOpen={isAttributesPanelOpen}
        onClose={closeAttributesPanel}
        attributes={selectedNodeAttributes}
        nodeName={selectedNodeName}
      />
    </div>
  );
}

export default App;
