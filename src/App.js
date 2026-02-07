import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { LiveProvider, LiveError, LivePreview } from 'react-live';
import { 
  LineChart, BarChart, AreaChart, PieChart, 
  Line, Bar, Area, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  ResponsiveContainer 
} from 'recharts';
import './App.css';

function App() {
  const [jsxContent, setJsxContent] = useState('');
  const [fileName, setFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  // Transform the code to work with react-live
  const transformCode = (code) => {
    if (!code || !code.trim()) return '';
    
    // Remove imports as they won't work in react-live
    let transformed = code.replace(/^import\s+.*?from\s+['"].*?['"];?\s*/gm, '');
    transformed = transformed.trim();
    
    // Remove export statements
    transformed = transformed.replace(/export\s+default\s+/g, '');
    transformed = transformed.replace(/export\s+/g, '');
    
    // Check if it's a component definition (function or arrow function)
    const isFunctionComponent = /^(?:function\s+\w+|const\s+\w+\s*=\s*(?:\(.*?\)|[^=]+)\s*=>)/.test(transformed);
    const hasJSXElement = /<[A-Z]/.test(transformed) || /<[a-z]/.test(transformed);
    
    // If it's a function component, we need to render it
    if (isFunctionComponent) {
      // Extract component name
      const nameMatch = transformed.match(/(?:function\s+(\w+)|const\s+(\w+)\s*=)/);
      const componentName = nameMatch ? (nameMatch[1] || nameMatch[2]) : null;
      
      if (componentName && !transformed.includes('render(')) {
        transformed += `\n\nrender(<${componentName} />);`;
      }
    } else if (hasJSXElement && !transformed.includes('render(')) {
      // If it's just JSX without a component wrapper, wrap it in a render call
      transformed = `render(${transformed});`;
    }
    
    return transformed;
  };

  const handleFileUpload = (file) => {
    if (file && (file.name.endsWith('.jsx') || file.name.endsWith('.js'))) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setJsxContent(e.target.result);
        setFileName(file.name);
      };
      reader.readAsText(file);
    } else {
      alert('Please upload a valid JSX or JS file');
    }
  };

  const handleFileInput = (e) => {
    const file = e.target.files[0];
    handleFileUpload(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFileUpload(file);
  };

  const clearFile = () => {
    setJsxContent('');
    setFileName('');
  };

  return (
    <div className="App">
      <header className="header">
        <div className="header-content">
          <h1>JSX Viewer</h1>
          <p className="subtitle">Upload and preview your JSX files with syntax highlighting</p>
        </div>
      </header>

      <main className="main-content">
        {!jsxContent ? (
          <div
            className={`upload-zone ${isDragging ? 'dragging' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="upload-icon">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            <h2>Drop your JSX file here</h2>
            <p className="upload-hint">or click to browse</p>
            <input
              type="file"
              accept=".jsx,.js"
              onChange={handleFileInput}
              className="file-input"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="upload-button">
              Choose File
            </label>
          </div>
        ) : (
          <div className="preview-container">
            <div className="preview-header">
              <div className="file-info">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
                  <polyline points="13 2 13 9 20 9" />
                </svg>
                <span className="file-name">{fileName}</span>
              </div>
              <button onClick={clearFile} className="clear-button">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
                Clear
              </button>
            </div>
            <div className="content-wrapper">
              <div className="preview-panel-full">
                <div className="panel-title">Live Preview</div>
                <div className="live-preview">
                  <LiveProvider 
                    code={transformCode(jsxContent)} 
                    scope={{ 
                      React, 
                      useState, 
                      useEffect, 
                      useRef, 
                      useMemo, 
                      useCallback,
                      ResponsiveContainer,
                      LineChart,
                      BarChart,
                      AreaChart,
                      PieChart,
                      Line,
                      Bar,
                      Area,
                      Pie,
                      Cell,
                      XAxis,
                      YAxis,
                      CartesianGrid,
                      Tooltip,
                      Legend
                    }}
                    noInline={true}
                  >
                    <div className="preview-output">
                      <LivePreview />
                    </div>
                    <LiveError className="preview-error" />
                  </LiveProvider>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
