'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, ArrowUp, ArrowDown, CaseSensitive, Regex } from 'lucide-react';

interface SearchBarProps {
  code: string;
  onFind: (query: string, options: SearchOptions) => void;
  onClose: () => void;
}

interface SearchOptions {
  caseSensitive: boolean;
  useRegex: boolean;
  wholeWord: boolean;
}

interface SearchResult {
  line: number;
  column: number;
  match: string;
}

export default function SearchBar({ code, onFind, onClose }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [options, setOptions] = useState<SearchOptions>({
    caseSensitive: false,
    useRegex: false,
    wholeWord: false,
  });
  const [results, setResults] = useState<SearchResult[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  useEffect(() => {
    if (query.trim()) {
      performSearch();
    } else {
      setResults([]);
      setCurrentIndex(-1);
    }
  }, [query, options, code]);

  const performSearch = () => {
    const lines = code.split('\n');
    const found: SearchResult[] = [];

    lines.forEach((line, lineIndex) => {
      let searchPattern: RegExp | string = query;

      if (options.useRegex) {
        try {
          const flags = options.caseSensitive ? 'g' : 'gi';
          searchPattern = new RegExp(query, flags);
        } catch (e) {
          // Invalid regex, skip
          return;
        }
      } else {
        if (options.wholeWord) {
          searchPattern = new RegExp(
            `\\b${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`,
            options.caseSensitive ? 'g' : 'gi'
          );
        } else {
          searchPattern = options.caseSensitive ? query : query.toLowerCase();
        }
      }

      if (options.useRegex || options.wholeWord) {
        const regex = searchPattern as RegExp;
        let match;
        while ((match = regex.exec(line)) !== null) {
          found.push({
            line: lineIndex + 1,
            column: match.index + 1,
            match: match[0],
          });
        }
      } else {
        const searchStr = searchPattern as string;
        const lineToSearch = options.caseSensitive ? line : line.toLowerCase();
        let index = lineToSearch.indexOf(searchStr);
        while (index !== -1) {
          found.push({
            line: lineIndex + 1,
            column: index + 1,
            match: line.substring(index, index + searchStr.length),
          });
          index = lineToSearch.indexOf(searchStr, index + 1);
        }
      }
    });

    setResults(found);
    if (found.length > 0) {
      setCurrentIndex(0);
      onFind(query, options);
    } else {
      setCurrentIndex(-1);
    }
  };

  const navigateResults = (direction: 'next' | 'prev') => {
    if (results.length === 0) return;

    if (direction === 'next') {
      setCurrentIndex((prev) => (prev + 1) % results.length);
    } else {
      setCurrentIndex((prev) => (prev - 1 + results.length) % results.length);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'Enter' && e.shiftKey) {
        e.preventDefault();
        navigateResults('prev');
      } else if (e.key === 'Enter') {
        e.preventDefault();
        navigateResults('next');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [results.length]);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="absolute top-4 right-4 z-50 bg-slate-800 border border-white/20 rounded-lg shadow-2xl p-4 min-w-[400px]"
      >
        <div className="flex items-center gap-2 mb-3">
          <Search className="w-5 h-5 text-gray-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search in code..."
            className="flex-1 bg-slate-900 text-white placeholder-gray-500 px-3 py-2 rounded border border-white/10 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded transition-colors"
          >
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        {results.length > 0 && (
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="text-gray-400">
              {currentIndex + 1} of {results.length} results
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigateResults('prev')}
                className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded text-gray-400 hover:text-white transition-colors flex items-center gap-1"
              >
                <ArrowUp className="w-3 h-3" />
                Prev
              </button>
              <button
                onClick={() => navigateResults('next')}
                className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded text-gray-400 hover:text-white transition-colors flex items-center gap-1"
              >
                Next
                <ArrowDown className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        {query && results.length === 0 && (
          <div className="text-sm text-gray-400 mb-3">No results found</div>
        )}

        <div className="flex items-center gap-4 text-sm">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={options.caseSensitive}
              onChange={(e) =>
                setOptions({ ...options, caseSensitive: e.target.checked })
              }
              className="w-4 h-4"
            />
            <CaseSensitive className="w-4 h-4 text-gray-400" />
            <span className="text-gray-400">Case sensitive</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={options.useRegex}
              onChange={(e) =>
                setOptions({ ...options, useRegex: e.target.checked })
              }
              className="w-4 h-4"
            />
            <Regex className="w-4 h-4 text-gray-400" />
            <span className="text-gray-400">Regex</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={options.wholeWord}
              onChange={(e) =>
                setOptions({ ...options, wholeWord: e.target.checked })
              }
              className="w-4 h-4"
            />
            <span className="text-gray-400">Whole word</span>
          </label>
        </div>

        <div className="mt-3 text-xs text-gray-500">
          <kbd className="px-1.5 py-0.5 bg-white/10 rounded">Enter</kbd> Next •{' '}
          <kbd className="px-1.5 py-0.5 bg-white/10 rounded">Shift+Enter</kbd> Prev •{' '}
          <kbd className="px-1.5 py-0.5 bg-white/10 rounded">ESC</kbd> Close
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
