'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Code2, GitBranch, Network } from 'lucide-react';
import { parseCodeStructure, Dependency } from '@/lib/codeAnalysis';

interface Node {
  id: string;
  label: string;
  type: 'function' | 'class' | 'module';
  x?: number;
  y?: number;
  fx?: number;
  fy?: number;
}

interface Link {
  source: string;
  target: string;
  type: string;
}

interface CodeDependencyGraphProps {
  code: string;
}

export default function CodeDependencyGraph({ code }: CodeDependencyGraphProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [links, setLinks] = useState<Link[]>([]);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  useEffect(() => {
    const structure = parseCodeStructure(code);
    
    // Create nodes
    const graphNodes: Node[] = [];
    structure.functions.forEach(func => {
      graphNodes.push({
        id: func.name,
        label: func.name,
        type: 'function',
      });
    });
    structure.classes.forEach(cls => {
      graphNodes.push({
        id: cls.name,
        label: cls.name,
        type: 'class',
      });
    });
    
    // Create links
    const graphLinks: Link[] = structure.dependencies.map(dep => ({
      source: dep.from,
      target: dep.to,
      type: dep.type,
    }));
    
    // Add implicit links (functions calling other functions)
    structure.functions.forEach(func => {
      structure.functions.forEach(otherFunc => {
        if (func.name !== otherFunc.name && code.includes(`${func.name}(${otherFunc.name}`)) {
          graphLinks.push({
            source: func.name,
            target: otherFunc.name,
            type: 'calls',
          });
        }
      });
    });
    
    // Simple force-directed layout
    const width = 600;
    const height = 400;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 3;
    
    const positionedNodes = graphNodes.map((node, i) => {
      const angle = (2 * Math.PI * i) / graphNodes.length;
      return {
        ...node,
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
      };
    });
    
    setNodes(positionedNodes);
    setLinks(graphLinks);
  }, [code]);

  const getNodeColor = (type: string) => {
    switch (type) {
      case 'function': return '#8b5cf6';
      case 'class': return '#ec4899';
      default: return '#3b82f6';
    }
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-white/10 rounded-xl p-6">
      <div className="flex items-center gap-2 mb-4">
        <Network className="w-5 h-5 text-purple-400" />
        <h3 className="text-lg font-semibold text-white">Code Dependency Graph</h3>
      </div>
      
      <div className="relative">
        <svg
          ref={svgRef}
          width="100%"
          height="400"
          className="border border-white/10 rounded-lg bg-slate-900/50"
        >
          {/* Render links */}
          <g>
            {links.map((link, i) => {
              const sourceNode = nodes.find(n => n.id === link.source);
              const targetNode = nodes.find(n => n.id === link.target);
              if (!sourceNode || !targetNode || !sourceNode.x || !sourceNode.y || !targetNode.x || !targetNode.y) return null;
              
              return (
                <line
                  key={i}
                  x1={sourceNode.x}
                  y1={sourceNode.y}
                  x2={targetNode.x}
                  y2={targetNode.y}
                  stroke="#6b7280"
                  strokeWidth={1}
                  strokeOpacity={0.5}
                  markerEnd="url(#arrowhead)"
                />
              );
            })}
          </g>
          
          {/* Arrow marker */}
          <defs>
            <marker
              id="arrowhead"
              markerWidth="10"
              markerHeight="10"
              refX="9"
              refY="3"
              orient="auto"
            >
              <polygon points="0 0, 10 3, 0 6" fill="#6b7280" />
            </marker>
          </defs>
          
          {/* Render nodes */}
          {nodes.map((node) => {
            if (!node.x || !node.y) return null;
            
            return (
              <g key={node.id}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={selectedNode === node.id ? 20 : 15}
                  fill={getNodeColor(node.type)}
                  stroke={selectedNode === node.id ? '#fff' : 'transparent'}
                  strokeWidth={2}
                  className="cursor-pointer"
                  onClick={() => setSelectedNode(node.id === selectedNode ? null : node.id)}
                  style={{ transition: 'all 0.2s' }}
                />
                <text
                  x={node.x}
                  y={node.y + 25}
                  textAnchor="middle"
                  fill="#fff"
                  fontSize="12"
                  className="pointer-events-none"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
        
        {/* Legend */}
        <div className="mt-4 flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-purple-500" />
            <span className="text-gray-400">Function</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-pink-500" />
            <span className="text-gray-400">Class</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500" />
            <span className="text-gray-400">Module</span>
          </div>
        </div>
        
        {/* Node info */}
        {selectedNode && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-4 bg-slate-900/50 rounded-lg border border-white/10"
          >
            <h4 className="text-white font-semibold mb-2">{selectedNode}</h4>
            <div className="text-sm text-gray-400">
              <p>Type: {nodes.find(n => n.id === selectedNode)?.type}</p>
              <p>Dependencies: {links.filter(l => l.source === selectedNode).length}</p>
              <p>Dependents: {links.filter(l => l.target === selectedNode).length}</p>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
