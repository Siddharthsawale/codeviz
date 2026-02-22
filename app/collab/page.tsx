'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { 
  Users, Code2, TrendingUp, AlertCircle, CheckCircle2, Clock, 
  GitBranch, FileCode, Zap, Shield, Settings, Download, 
  Play, Pause, Maximize2, Minimize2, Copy, Save, Network, Terminal, BarChart3,
  Undo2, Redo2, Search, Sparkles, Loader2, FolderOpen
} from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import Link from 'next/link';
import CommandPalette from '@/components/CommandPalette';
import CodeExecutionSandbox from '@/components/CodeExecutionSandbox';
import CodeDependencyGraph from '@/components/CodeDependencyGraph';
import SearchBar from '@/components/SearchBar';
import ProjectManager from '@/components/ProjectManager';
import { getAdvancedMetrics, parseCodeStructure, AdvancedMetrics } from '@/lib/codeAnalysis';
import { UndoRedoManager } from '@/lib/undoRedo';
import { formatCode } from '@/lib/codeFormatter';
import { useHotkeys } from 'react-hotkeys-hook';
import { Project } from '@/lib/supabase';
import { analyzeCodeWithAI, AIAnalysisResult } from '@/lib/aiAnalysis';

interface CodeMetrics {
  lines: number;
  complexity: number;
  functions: number;
  issues: number;
  performance: number;
  maintainability: number;
}

interface User {
  id: string;
  name: string;
  color: string;
  cursor: { line: number; column: number };
}

interface Suggestion {
  id: number;
  type: 'error' | 'warning' | 'info' | 'success';
  message: string;
  line: number;
  severity: number;
}

export default function CollabPage() {
  const [code, setCode] = useState(`// Advanced Fibonacci Implementation
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

// Optimized with Memoization
function optimizedFibonacci(n) {
  const memo = {};
  function fib(n) {
    if (n in memo) return memo[n];
    if (n <= 1) return n;
    memo[n] = fib(n - 1) + fib(n - 2);
    return memo[n];
  }
  return fib(n);
}

// Iterative Approach
function iterativeFibonacci(n) {
  if (n <= 1) return n;
  let a = 0, b = 1;
  for (let i = 2; i <= n; i++) {
    [a, b] = [b, a + b];
  }
  return b;
}

// Example usage
console.log(fibonacci(10));
console.log(optimizedFibonacci(10));
console.log(iterativeFibonacci(10));`);

  const [previousCode, setPreviousCode] = useState(code);
  const [language, setLanguage] = useState('javascript');
  const [metrics, setMetrics] = useState<CodeMetrics>({
    lines: 25,
    complexity: 8,
    functions: 3,
    issues: 2,
    performance: 85,
    maintainability: 92,
  });

  const [activeUsers, setActiveUsers] = useState<User[]>([
    { id: '1', name: 'You', color: '#8b5cf6', cursor: { line: 1, column: 5 } },
    { id: '2', name: 'Alice', color: '#ec4899', cursor: { line: 5, column: 10 } },
    { id: '3', name: 'Bob', color: '#3b82f6', cursor: { line: 12, column: 8 } },
  ]);

  const [socket, setSocket] = useState<Socket | null>(null);
  const [isLive, setIsLive] = useState(true);
  const [showDiff, setShowDiff] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [showDependencyGraph, setShowDependencyGraph] = useState(false);
  const [showExecutionSandbox, setShowExecutionSandbox] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showProjectManager, setShowProjectManager] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isAnalyzingWithAI, setIsAnalyzingWithAI] = useState(false);
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [advancedMetrics, setAdvancedMetrics] = useState<AdvancedMetrics | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisResult | null>(null);
  
  // Undo/Redo system
  const undoRedoManagerRef = useRef<UndoRedoManager<string> | null>(null);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([
    { id: 1, type: 'warning', message: 'Consider memoization for recursive functions', line: 1, severity: 3 },
    { id: 2, type: 'info', message: 'Good use of memoization pattern', line: 5, severity: 1 },
    { id: 3, type: 'error', message: 'Missing error handling for negative inputs', line: 1, severity: 5 },
    { id: 4, type: 'success', message: 'Iterative approach is optimal for performance', line: 13, severity: 1 },
  ]);

  const editorRef = useRef<HTMLTextAreaElement>(null);

  // Initialize undo/redo manager
  useEffect(() => {
    undoRedoManagerRef.current = new UndoRedoManager(code, 50);
    updateUndoRedoState();
  }, []);

  const updateUndoRedoState = () => {
    if (undoRedoManagerRef.current) {
      const info = undoRedoManagerRef.current.getHistoryInfo();
      setCanUndo(info.canUndo);
      setCanRedo(info.canRedo);
    }
  };

  // Keyboard shortcuts
  useHotkeys('mod+z', (e) => {
    e.preventDefault();
    handleUndo();
  }, { enableOnFormTags: true });

  useHotkeys('mod+shift+z', (e) => {
    e.preventDefault();
    handleRedo();
  }, { enableOnFormTags: true });

  useHotkeys('mod+f', (e) => {
    e.preventDefault();
    setShowSearch(true);
  });

  useHotkeys('mod+k', (e) => {
    e.preventDefault();
    setShowCommandPalette(true);
  });

  useHotkeys('mod+shift+f', (e) => {
    e.preventDefault();
    handleFormatCode();
  });

  useHotkeys('mod+s', (e) => {
    e.preventDefault();
    setShowProjectManager(true);
  });

  useHotkeys('mod+o', (e) => {
    e.preventDefault();
    setShowProjectManager(true);
  });

  const handleProjectLoad = (project: Project) => {
    setCode(project.code);
    setLanguage(project.language);
    setCurrentProjectId(project.id);
    if (undoRedoManagerRef.current) {
      undoRedoManagerRef.current.clear();
      undoRedoManagerRef.current.setState(project.code);
      updateUndoRedoState();
    }
  };

  useEffect(() => {
    try {
      const newSocket = io('http://localhost:3001', {
        transports: ['websocket'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
      });

      newSocket.on('connect', () => {
        console.log('Connected to server');
        setIsLive(true);
      });

      newSocket.on('connect_error', () => {
        console.log('Server not available, running in standalone mode');
        setIsLive(false);
      });

      newSocket.on('code-update', (data: string) => {
        setPreviousCode(code);
        setCode(data);
      });

      newSocket.on('user-update', (users: User[]) => {
        setActiveUsers(users);
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    } catch (error) {
      console.log('Running in standalone mode');
      setIsLive(false);
    }
  }, []);

  // Advanced code analysis with AI
  useEffect(() => {
    const metrics = getAdvancedMetrics(code);
    setAdvancedMetrics(metrics);
    
    // Combine static analysis with AI analysis
    const newSuggestions: Suggestion[] = [];
    
    // Static analysis suggestions
    metrics.codeSmells.forEach((smell, idx) => {
      newSuggestions.push({
        id: 100 + idx,
        type: smell.severity >= 3 ? 'warning' : 'info',
        message: smell.message,
        line: smell.location.line,
        severity: smell.severity,
      });
    });
    
    metrics.securityIssues.forEach((issue, idx) => {
      newSuggestions.push({
        id: 200 + idx,
        type: issue.severity === 'critical' || issue.severity === 'high' ? 'error' : 'warning',
        message: `${issue.message}: ${issue.recommendation}`,
        line: issue.location.line,
        severity: issue.severity === 'critical' ? 5 : issue.severity === 'high' ? 4 : 3,
      });
    });

    // AI analysis suggestions (if available)
    if (aiAnalysis) {
      aiAnalysis.suggestions.forEach((suggestion, idx) => {
        newSuggestions.push({
          id: 300 + idx,
          type: suggestion.type,
          message: suggestion.message,
          line: suggestion.line,
          severity: suggestion.severity,
        });
      });

      aiAnalysis.security.forEach((issue, idx) => {
        newSuggestions.push({
          id: 400 + idx,
          type: issue.severity === 'critical' || issue.severity === 'high' ? 'error' : 'warning',
          message: `${issue.message}: ${issue.recommendation}`,
          line: issue.line,
          severity: issue.severity === 'critical' ? 5 : issue.severity === 'high' ? 4 : 3,
        });
      });
    }
    
    setSuggestions(newSuggestions);
  }, [code, aiAnalysis]);

  // AI Analysis (debounced)
  useEffect(() => {
    const timeoutId = setTimeout(async () => {
      if (code.length > 50) { // Only analyze if code is substantial
        setIsAnalyzingWithAI(true);
        try {
          const analysis = await analyzeCodeWithAI(code, language);
          setAiAnalysis(analysis);
        } catch (error) {
          console.error('AI analysis error:', error);
        } finally {
          setIsAnalyzingWithAI(false);
        }
      }
    }, 2000); // Debounce: wait 2 seconds after typing stops

    return () => clearTimeout(timeoutId);
  }, [code, language]);

  // Command palette keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowCommandPalette(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleCodeChange = (newCode: string) => {
    setPreviousCode(code);
    setCode(newCode);
    
    // Add to undo/redo history
    if (undoRedoManagerRef.current) {
      undoRedoManagerRef.current.setState(newCode);
      updateUndoRedoState();
    }
    
    // Advanced metrics calculation using AST parsing
    const structure = parseCodeStructure(newCode);
    const lines = newCode.split('\n').length;
    const functions = structure.functions.length;
    const classes = structure.classes.length;
    const advancedMetrics = getAdvancedMetrics(newCode);
    const complexity = advancedMetrics.cyclomaticComplexity;
    const issues = advancedMetrics.codeSmells.length + advancedMetrics.securityIssues.length;
    const performance = Math.min(100, Math.max(50, 100 - complexity * 2));
    const maintainability = advancedMetrics.maintainabilityIndex;
    
    setMetrics({
      lines,
      complexity,
      functions: functions + classes,
      issues,
      performance,
      maintainability,
    });

    // Emit to server if connected
    if (socket?.connected) {
      socket.emit('code-change', { roomId: 'default', code: newCode });
    }
  };

  const handleUndo = () => {
    if (undoRedoManagerRef.current) {
      const previousState = undoRedoManagerRef.current.undo();
      if (previousState !== null) {
        setCode(previousState);
        updateUndoRedoState();
      }
    }
  };

  const handleRedo = () => {
    if (undoRedoManagerRef.current) {
      const nextState = undoRedoManagerRef.current.redo();
      if (nextState !== null) {
        setCode(nextState);
        updateUndoRedoState();
      }
    }
  };

  const handleFormatCode = async () => {
    setIsLoading(true);
    try {
      const formatted = await formatCode(code, language);
      handleCodeChange(formatted);
    } catch (error) {
      console.error('Formatting error:', error);
    } finally {
      setTimeout(() => setIsLoading(false), 300);
    }
  };

  // Command palette commands
  const commands = [
    {
      id: 'toggle-diff',
      label: 'Toggle Code Diff',
      icon: GitBranch,
      category: 'View',
      shortcut: 'Cmd+D',
      action: () => setShowDiff(!showDiff),
    },
    {
      id: 'toggle-fullscreen',
      label: 'Toggle Fullscreen',
      icon: Maximize2,
      category: 'View',
      shortcut: 'Cmd+F',
      action: () => setIsFullscreen(!isFullscreen),
    },
    {
      id: 'show-dependency-graph',
      label: 'Show Dependency Graph',
      icon: Network,
      category: 'Analysis',
      shortcut: 'Cmd+G',
      action: () => setShowDependencyGraph(!showDependencyGraph),
    },
    {
      id: 'show-execution-sandbox',
      label: 'Show Execution Sandbox',
      icon: Terminal,
      category: 'Tools',
      shortcut: 'Cmd+E',
      action: () => setShowExecutionSandbox(!showExecutionSandbox),
    },
    {
      id: 'copy-code',
      label: 'Copy Code',
      icon: Copy,
      category: 'Edit',
      shortcut: 'Cmd+C',
      action: () => navigator.clipboard.writeText(code),
    },
    {
      id: 'format-code',
      label: 'Format Code',
      icon: Sparkles,
      category: 'Edit',
      shortcut: 'Cmd+Shift+F',
      action: handleFormatCode,
    },
    {
      id: 'search',
      label: 'Search in Code',
      icon: Search,
      category: 'View',
      shortcut: 'Cmd+F',
      action: () => setShowSearch(true),
    },
    {
      id: 'undo',
      label: 'Undo',
      icon: Undo2,
      category: 'Edit',
      shortcut: 'Cmd+Z',
      action: handleUndo,
    },
    {
      id: 'redo',
      label: 'Redo',
      icon: Redo2,
      category: 'Edit',
      shortcut: 'Cmd+Shift+Z',
      action: handleRedo,
    },
    {
      id: 'go-to-dashboard',
      label: 'Go to Dashboard',
      icon: BarChart3,
      category: 'Navigation',
      shortcut: 'Cmd+Shift+D',
      action: () => window.location.href = '/dashboard',
    },
    {
      id: 'save-project',
      label: 'Save Project',
      icon: Save,
      category: 'File',
      shortcut: 'Cmd+S',
      action: () => setShowProjectManager(true),
    },
    {
      id: 'open-project',
      label: 'Open Project',
      icon: FolderOpen,
      category: 'File',
      shortcut: 'Cmd+O',
      action: () => setShowProjectManager(true),
    },
  ];

  const getDiff = () => {
    const oldLines = previousCode.split('\n');
    const newLines = code.split('\n');
    const diff = [];
    const maxLen = Math.max(oldLines.length, newLines.length);
    
    for (let i = 0; i < maxLen; i++) {
      const oldLine = oldLines[i] || '';
      const newLine = newLines[i] || '';
      if (oldLine !== newLine) {
        diff.push({
          line: i + 1,
          old: oldLine,
          new: newLine,
          type: oldLine === '' ? 'added' : newLine === '' ? 'deleted' : 'modified',
        });
      }
    }
    return diff;
  };

  const complexityData = [
    { name: 'Mon', value: 5 },
    { name: 'Tue', value: 7 },
    { name: 'Wed', value: 6 },
    { name: 'Thu', value: 8 },
    { name: 'Fri', value: 7 },
    { name: 'Sat', value: 4 },
    { name: 'Sun', value: 6 },
  ];

  const performanceData = [
    { name: 'Performance', value: metrics.performance },
    { name: 'Maintainability', value: metrics.maintainability },
    { name: 'Code Quality', value: 88 },
    { name: 'Test Coverage', value: 75 },
  ];

  const COLORS = ['#8b5cf6', '#ec4899', '#3b82f6', '#10b981'];

  const languages = [
    { value: 'javascript', label: 'JavaScript' },
    { value: 'typescript', label: 'TypeScript' },
    { value: 'python', label: 'Python' },
    { value: 'java', label: 'Java' },
    { value: 'go', label: 'Go' },
    { value: 'rust', label: 'Rust' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Enhanced Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6"
        >
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <Code2 className="w-8 h-8 text-purple-400" />
              <span className="text-2xl font-bold text-white">CodeViz</span>
            </Link>
            <div className="h-8 w-px bg-white/20" />
            <h1 className="text-2xl font-bold text-white">Collaboration Studio</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-lg border border-white/20">
              <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-green-400 animate-pulse' : 'bg-gray-400'}`} />
              <span className="text-white font-medium text-sm">
                {isLive ? `${activeUsers.length} Active` : 'Offline'}
              </span>
            </div>
            <Link
              href="/dashboard"
              className="px-4 py-2 bg-white/10 backdrop-blur-sm text-white rounded-lg border border-white/20 hover:bg-white/20 transition-all text-sm font-medium"
            >
              Dashboard
            </Link>
          </div>
        </motion.div>

        {/* User Avatars */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 mb-4"
        >
          <span className="text-gray-400 text-sm mr-2">Collaborators:</span>
          {activeUsers.map((user) => (
            <div
              key={user.id}
              className="flex items-center gap-2 px-3 py-1.5 bg-white/5 backdrop-blur-sm rounded-lg border border-white/10"
              style={{ borderColor: `${user.color}40` }}
            >
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                style={{ backgroundColor: user.color }}
              >
                {user.name[0]}
              </div>
              <span className="text-white text-sm">{user.name}</span>
            </div>
          ))}
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Enhanced Code Editor */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={`lg:col-span-2 space-y-4 ${isFullscreen ? 'lg:col-span-3' : ''}`}
          >
            <div className="bg-slate-800/50 backdrop-blur-sm border border-white/10 rounded-xl p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                  <h2 className="text-xl font-semibold text-white">Code Editor</h2>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="px-3 py-1.5 bg-slate-700/50 text-white rounded-lg border border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {languages.map((lang) => (
                      <option key={lang.value} value={lang.value}>{lang.label}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleUndo}
                    disabled={!canUndo}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Undo (Cmd+Z)"
                  >
                    <Undo2 className={`w-5 h-5 ${canUndo ? 'text-gray-400' : 'text-gray-600'}`} />
                  </button>
                  <button
                    onClick={handleRedo}
                    disabled={!canRedo}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Redo (Cmd+Shift+Z)"
                  >
                    <Redo2 className={`w-5 h-5 ${canRedo ? 'text-gray-400' : 'text-gray-600'}`} />
                  </button>
                  <div className="w-px h-6 bg-white/10" />
                  <button
                    onClick={() => setShowSearch(true)}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    title="Search (Cmd+F)"
                  >
                    <Search className="w-5 h-5 text-gray-400" />
                  </button>
                  <button
                    onClick={handleFormatCode}
                    disabled={isLoading}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50"
                    title="Format Code (Cmd+Shift+F)"
                  >
                    {isLoading ? (
                      <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
                    ) : (
                      <Sparkles className="w-5 h-5 text-gray-400" />
                    )}
                  </button>
                  <div className="w-px h-6 bg-white/10" />
                  <button
                    onClick={() => setShowDiff(!showDiff)}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    title="Show Diff"
                  >
                    <GitBranch className="w-5 h-5 text-gray-400" />
                  </button>
                  <button
                    onClick={() => navigator.clipboard.writeText(code)}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    title="Copy Code"
                  >
                    <Copy className="w-5 h-5 text-gray-400" />
                  </button>
                  <button
                    onClick={() => setShowProjectManager(true)}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    title="Save/Open Project (Cmd+S)"
                  >
                    <Save className="w-5 h-5 text-gray-400" />
                  </button>
                  <button
                    onClick={() => setIsFullscreen(!isFullscreen)}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    title="Toggle Fullscreen"
                  >
                    {isFullscreen ? (
                      <Minimize2 className="w-5 h-5 text-gray-400" />
                    ) : (
                      <Maximize2 className="w-5 h-5 text-gray-400" />
                    )}
                  </button>
                  <div className={`px-3 py-1 rounded text-sm font-medium ${
                    isLive ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'
                  }`}>
                    {isLive ? 'Live' : 'Offline'}
                  </div>
                </div>
              </div>

              {/* Code Diff Viewer */}
              <AnimatePresence>
                {showDiff && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mb-4 p-4 bg-slate-900/50 rounded-lg border border-white/10 max-h-48 overflow-y-auto"
                  >
                    <h3 className="text-sm font-semibold text-white mb-2">Recent Changes</h3>
                    {getDiff().slice(0, 5).map((change) => (
                      <div key={change.line} className="text-xs font-mono mb-1">
                        <span className="text-gray-400">Line {change.line}: </span>
                        {change.type === 'added' && (
                          <span className="text-green-400">+ {change.new}</span>
                        )}
                        {change.type === 'deleted' && (
                          <span className="text-red-400">- {change.old}</span>
                        )}
                        {change.type === 'modified' && (
                          <>
                            <span className="text-red-400">- {change.old}</span>
                            <br />
                            <span className="text-green-400 ml-8">+ {change.new}</span>
                          </>
                        )}
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              <textarea
                ref={editorRef}
                value={code}
                onChange={(e) => handleCodeChange(e.target.value)}
                className="w-full h-96 bg-slate-900/50 text-gray-100 font-mono text-sm p-4 rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                spellCheck={false}
                placeholder="Start typing your code..."
              />
              <div className="mt-4 relative">
                <SyntaxHighlighter
                  language={language}
                  style={vscDarkPlus}
                  customStyle={{
                    borderRadius: '0.5rem',
                    padding: '1rem',
                    fontSize: '0.875rem',
                    background: '#0f172a',
                  }}
                  showLineNumbers
                >
                  {code}
                </SyntaxHighlighter>
                {/* Live cursors overlay */}
                {activeUsers.map((user) => (
                  <div
                    key={user.id}
                    className="absolute w-0.5 h-5"
                    style={{
                      left: `${user.cursor.column * 8}px`,
                      top: `${(user.cursor.line - 1) * 20 + 16}px`,
                      backgroundColor: user.color,
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Code Execution Sandbox */}
            <AnimatePresence>
              {showExecutionSandbox && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <CodeExecutionSandbox code={code} language={language} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Dependency Graph */}
            <AnimatePresence>
              {showDependencyGraph && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <CodeDependencyGraph code={code} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Advanced Metrics Display */}
            {advancedMetrics && (
              <div className="bg-slate-800/50 backdrop-blur-sm border border-white/10 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-purple-400" />
                  Advanced Code Analysis
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-3 bg-purple-500/10 rounded-lg border border-purple-500/30">
                    <div className="text-xs text-gray-400 mb-1">Cyclomatic Complexity</div>
                    <div className="text-xl font-bold text-white">{advancedMetrics.cyclomaticComplexity}</div>
                  </div>
                  <div className="p-3 bg-blue-500/10 rounded-lg border border-blue-500/30">
                    <div className="text-xs text-gray-400 mb-1">Maintainability Index</div>
                    <div className="text-xl font-bold text-white">{Math.round(advancedMetrics.maintainabilityIndex)}</div>
                  </div>
                  <div className="p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/30">
                    <div className="text-xs text-gray-400 mb-1">Code Smells</div>
                    <div className="text-xl font-bold text-white">{advancedMetrics.codeSmells.length}</div>
                  </div>
                  <div className="p-3 bg-red-500/10 rounded-lg border border-red-500/30">
                    <div className="text-xs text-gray-400 mb-1">Security Issues</div>
                    <div className="text-xl font-bold text-white">{advancedMetrics.securityIssues.length}</div>
                  </div>
                </div>
                {advancedMetrics.securityIssues.length > 0 && (
                  <div className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                    <h4 className="text-sm font-semibold text-red-400 mb-2">Security Vulnerabilities Detected</h4>
                    {advancedMetrics.securityIssues.slice(0, 3).map((issue, idx) => (
                      <div key={idx} className="text-xs text-gray-300 mb-1">
                        <span className="font-medium">{issue.type.toUpperCase()}</span>: {issue.message} (Line {issue.location.line})
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Enhanced Suggestions */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-white/10 rounded-xl p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Zap className="w-5 h-5 text-yellow-400" />
                  AI-Powered Suggestions
                  {isAnalyzingWithAI && (
                    <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
                  )}
                  {aiAnalysis && (
                    <span className="text-xs px-2 py-1 bg-purple-500/20 text-purple-300 rounded">
                      Quality: {aiAnalysis.quality}/10
                    </span>
                  )}
                </h3>
                <span className="text-sm text-gray-400">{suggestions.length} suggestions</span>
              </div>
              {aiAnalysis?.summary && (
                <div className="mb-4 p-3 bg-purple-500/10 border border-purple-500/30 rounded-lg">
                  <p className="text-sm text-gray-300">{aiAnalysis.summary}</p>
                </div>
              )}
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {suggestions
                  .sort((a, b) => b.severity - a.severity)
                  .map((suggestion) => (
                    <motion.div
                      key={suggestion.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      whileHover={{ scale: 1.02, x: 5 }}
                      className={`p-4 rounded-lg border cursor-pointer ${
                        suggestion.type === 'error'
                          ? 'bg-red-500/10 border-red-500/30 hover:border-red-500/50'
                          : suggestion.type === 'warning'
                          ? 'bg-yellow-500/10 border-yellow-500/30 hover:border-yellow-500/50'
                          : suggestion.type === 'success'
                          ? 'bg-green-500/10 border-green-500/30 hover:border-green-500/50'
                          : 'bg-blue-500/10 border-blue-500/30 hover:border-blue-500/50'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {suggestion.type === 'error' ? (
                          <AlertCircle className="w-5 h-5 text-red-400 mt-0.5" />
                        ) : suggestion.type === 'warning' ? (
                          <AlertCircle className="w-5 h-5 text-yellow-400 mt-0.5" />
                        ) : suggestion.type === 'success' ? (
                          <CheckCircle2 className="w-5 h-5 text-green-400 mt-0.5" />
                        ) : (
                          <CheckCircle2 className="w-5 h-5 text-blue-400 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-white text-sm font-medium">{suggestion.message}</p>
                            <span className="text-xs text-gray-400">Severity: {suggestion.severity}/5</span>
                          </div>
                          <p className="text-gray-400 text-xs">Line {suggestion.line}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
              </div>
            </div>
          </motion.div>

          {/* Enhanced Analytics Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className={`space-y-4 ${isFullscreen ? 'hidden' : ''}`}
          >
            {/* Metrics Cards */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: FileCode, label: 'Lines', value: metrics.lines, color: 'purple' },
                { icon: TrendingUp, label: 'Complexity', value: metrics.complexity, color: 'blue' },
                { icon: CheckCircle2, label: 'Functions', value: metrics.functions, color: 'green' },
                { icon: AlertCircle, label: 'Issues', value: metrics.issues, color: 'red' },
              ].map((metric) => (
                <div
                  key={metric.label}
                  className={`bg-gradient-to-br from-${metric.color}-600/20 to-${metric.color}-500/10 backdrop-blur-sm border border-${metric.color}-500/30 rounded-xl p-4 hover:scale-105 transition-transform`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <metric.icon className={`w-4 h-4 text-${metric.color}-400`} />
                    <span className="text-gray-400 text-xs">{metric.label}</span>
                  </div>
                  <div className="text-2xl font-bold text-white">{metric.value}</div>
                </div>
              ))}
            </div>

            {/* Performance Metrics */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-white/10 rounded-xl p-4">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-purple-400" />
                Performance
              </h3>
              <div className="space-y-3">
                {[
                  { label: 'Performance', value: metrics.performance, color: '#10b981' },
                  { label: 'Maintainability', value: metrics.maintainability, color: '#3b82f6' },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-gray-400 text-sm">{item.label}</span>
                      <span className="text-white text-sm font-medium">{item.value}%</span>
                    </div>
                    <div className="w-full bg-slate-700/50 rounded-full h-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${item.value}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="h-2 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Complexity Trend */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-white/10 rounded-xl p-4">
              <h3 className="text-lg font-semibold text-white mb-4">Complexity Trend</h3>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={complexityData}>
                  <defs>
                    <linearGradient id="colorComplexity" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="name" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1f2937',
                      border: '1px solid #374151',
                      borderRadius: '0.5rem',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#8b5cf6"
                    fillOpacity={1}
                    fill="url(#colorComplexity)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Code Structure */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-white/10 rounded-xl p-4">
              <h3 className="text-lg font-semibold text-white mb-4">Code Structure</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={performanceData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${percent ? (percent * 100).toFixed(0) : 0}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {performanceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1f2937',
                      border: '1px solid #374151',
                      borderRadius: '0.5rem',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Search Bar */}
      {showSearch && (
        <SearchBar
          code={code}
          onFind={(query, options) => {
            // Scroll to first result if found
            console.log('Search:', query, options);
          }}
          onClose={() => setShowSearch(false)}
        />
      )}

      {/* Project Manager */}
      {showProjectManager && (
        <ProjectManager
          currentCode={code}
          currentLanguage={language}
          onProjectLoad={handleProjectLoad}
          onClose={() => setShowProjectManager(false)}
        />
      )}

      {/* Command Palette */}
      <CommandPalette
        commands={commands}
        isOpen={showCommandPalette}
        onClose={() => setShowCommandPalette(false)}
      />
    </div>
  );
}
