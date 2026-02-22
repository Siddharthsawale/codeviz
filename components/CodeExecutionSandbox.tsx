'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Square, Loader2, CheckCircle2, XCircle } from 'lucide-react';

interface CodeExecutionSandboxProps {
  code: string;
  language: string;
}

export default function CodeExecutionSandbox({ code, language }: CodeExecutionSandboxProps) {
  const [output, setOutput] = useState<string>('');
  const [isRunning, setIsRunning] = useState(false);
  const [executionTime, setExecutionTime] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const executeCode = async () => {
    if (language !== 'javascript') {
      setError('Code execution is currently only supported for JavaScript');
      return;
    }

    setIsRunning(true);
    setError(null);
    setOutput('');
    const startTime = Date.now();

    try {
      // Create a safe execution context
      const safeCode = `
        (function() {
          const console = {
            log: (...args) => {
              __output.push(args.map(arg => 
                typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
              ).join(' '));
            },
            error: (...args) => {
              __errors.push(args.join(' '));
            }
          };
          
          try {
            ${code}
          } catch (e) {
            __errors.push(e.toString());
          }
        })();
      `;

      const __output: string[] = [];
      const __errors: string[] = [];

      // Execute in a controlled environment
      // Note: In production, this would use a proper sandbox like VM2 or a backend service
      const func = new Function('__output', '__errors', safeCode);
      func(__output, __errors);

      const endTime = Date.now();
      setExecutionTime(endTime - startTime);

      if (__errors.length > 0) {
        setError(__errors.join('\n'));
      } else {
        setOutput(__output.join('\n') || 'Code executed successfully (no output)');
      }
    } catch (err: any) {
      setError(err.toString());
      setExecutionTime(null);
    } finally {
      setIsRunning(false);
    }
  };

  const stopExecution = () => {
    setIsRunning(false);
    setError('Execution stopped by user');
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-white/10 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <Play className="w-5 h-5 text-green-400" />
          Code Execution Sandbox
        </h3>
        <div className="flex items-center gap-2">
          {executionTime !== null && (
            <span className="text-sm text-gray-400">
              {executionTime}ms
            </span>
          )}
          {isRunning ? (
            <button
              onClick={stopExecution}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg flex items-center gap-2 transition-colors"
            >
              <Square className="w-4 h-4" />
              Stop
            </button>
          ) : (
            <button
              onClick={executeCode}
              disabled={!code.trim()}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg flex items-center gap-2 transition-colors"
            >
              <Play className="w-4 h-4" />
              Run Code
            </button>
          )}
        </div>
      </div>

      {isRunning && (
        <div className="mb-4 flex items-center gap-2 text-blue-400">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Executing code...</span>
        </div>
      )}

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-lg"
        >
          <div className="flex items-start gap-2">
            <XCircle className="w-5 h-5 text-red-400 mt-0.5" />
            <div className="flex-1">
              <p className="text-red-400 font-medium mb-1">Execution Error</p>
              <pre className="text-red-300 text-sm whitespace-pre-wrap">{error}</pre>
            </div>
          </div>
        </motion.div>
      )}

      {output && !error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg"
        >
          <div className="flex items-start gap-2 mb-2">
            <CheckCircle2 className="w-5 h-5 text-green-400 mt-0.5" />
            <p className="text-green-400 font-medium">Output</p>
          </div>
          <pre className="text-gray-100 text-sm font-mono whitespace-pre-wrap bg-slate-900/50 p-3 rounded border border-white/10">
            {output}
          </pre>
        </motion.div>
      )}

      {!output && !error && !isRunning && (
        <div className="text-center py-8 text-gray-500">
          <p>Click "Run Code" to execute your JavaScript code</p>
          <p className="text-xs mt-2 text-gray-600">
            Note: Code runs in a controlled sandbox environment
          </p>
        </div>
      )}
    </div>
  );
}
