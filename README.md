# Ok cubid Visualizer

A React-based web application that visualizes hierarchical node structures using React Flow. The application can display nodes with custom images for specific types, automatically creates connections between parent and child nodes, and supports multiple graphs with rich attribute display.

## Features

- **JSON Input**: Paste your node structure in JSON format
- **URL Loading**: Load node data directly from API endpoints
- **Multiple Graphs**: Support for visualizing multiple independent graphs simultaneously
- **Custom Node Types**: Support for different node types with custom images
- **Node Attributes**: Click on nodes to view their attributes in an expandable panel
- **Hierarchical Layout**: Automatic positioning of nodes in a tree-like structure
- **Interactive Graph**: Pan, zoom, and explore the generated graph (read-only)
- **Responsive Design**: Works on both desktop and mobile devices

## Node Structure

Each node should have the following properties:

```json
{
  "displayName": "Node Label",
  "type": "nodeType",
  "children": [
    {
      "displayName": "Child Node",
      "type": "childType",
      "attributes": {
        "key": "value",
        "filters": [
          {
            "name": "filter name",
            "expression": "filter expression"
          }
        ]
      },
      "children": []
    }
  ]
}
```

### Properties

- **displayName**: Text displayed on the node
- **type**: Node type (affects appearance)
- **children**: Array of child nodes (optional)
- **attributes**: Additional node properties (optional, displayed in expandable panel)

## Multiple Graphs Support

The application supports both single nodes and arrays of nodes:

```json
[
  {
    "displayName": "Graph 1 Root",
    "type": "kafka",
    "children": [...]
  },
  {
    "displayName": "Graph 2 Root", 
    "type": "kafka",
    "children": [...]
  }
]
```

## Supported Node Types

- **kafka**: Shows the kafka.png image from the types-pics folder
- **globalFilter**: Shows a default node with "G" icon
- **Other types**: Show default nodes with the first letter of the type

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm start
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

### Loading Data

1. **URL Loading**: Enter an API endpoint URL and click "Load" to fetch node data
2. **JSON Input**: Paste your own JSON data in the textarea
3. **Load Example**: Click "Load Example" to see sample node structures

### Visualization

1. **Visualize**: Click "Visualize" to generate the graph
2. **Explore**: Use mouse to pan, scroll to zoom, and navigate the graph
3. **View Attributes**: Click on nodes with attributes to expand and view their properties
4. **Clear**: Click "Clear" to reset the graph and input

### Graph Interaction

- **Pan**: Click and drag to move around the canvas
- **Zoom**: Use mouse wheel or pinch gestures to zoom in/out
- **Node Details**: Click on nodes to view their attributes (if available)
- **Read-Only**: Nodes cannot be moved, connected, or modified (viewing only)

## Example JSON

```json
[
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
      }
    ]
  }
]
```

## Adding Custom Node Types

To add support for new node types with custom images:

1. Place your image in the `public/types-pics/` folder
2. Update the `typeImageMap` in `src/components/CustomNode.tsx`:

```typescript
const typeImageMap: Record<string, string> = {
  kafka: '/types-pics/kafka.png',
  yourType: '/types-pics/your-image.png',
  // Add more mappings here
};
```

## URL Loading

The application supports loading node data from external APIs:

1. Enter a valid URL in the "Load from URL" field
2. Click "Load" to fetch the data
3. The data will be automatically loaded and visualized
4. Supports any JSON endpoint that returns the expected node structure

**Note**: The URL must return valid JSON and support CORS for browser-based requests.

## Technologies Used

- React 18
- TypeScript
- React Flow (for graph visualization)
- CSS3 (with responsive design)

## Project Structure

```
src/
├── components/
│   ├── CustomNode.tsx           # Custom node component
│   └── NodeAttributesPanel.tsx  # Attributes display panel
├── utils/
│   └── graphUtils.ts            # Graph conversion utilities
├── types.ts                      # TypeScript type definitions
├── App.tsx                       # Main application component
├── App.css                       # Application styles
├── index.tsx                     # Application entry point
└── index.css                     # Global styles
```

## Available Scripts

- `npm start`: Start development server
- `npm build`: Build for production
- `npm test`: Run tests
- `npm eject`: Eject from Create React App (not recommended)

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## License

This project is open source and available under the MIT License.
