'use client';

import { motion } from 'framer-motion';

export function CodeEditorSkeleton() {
  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-white/10 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="h-6 w-32 bg-slate-700/50 rounded animate-pulse" />
        <div className="h-8 w-24 bg-slate-700/50 rounded animate-pulse" />
      </div>
      <div className="space-y-2">
        {[...Array(10)].map((_, i) => (
          <div
            key={i}
            className="h-4 bg-slate-700/50 rounded animate-pulse"
            style={{ width: `${Math.random() * 40 + 60}%` }}
          />
        ))}
      </div>
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-white/10 rounded-xl p-6">
      <div className="h-6 w-48 bg-slate-700/50 rounded animate-pulse mb-4" />
      <div className="h-64 bg-slate-700/30 rounded animate-pulse" />
    </div>
  );
}

export function MetricCardSkeleton() {
  return (
    <div className="bg-gradient-to-br from-purple-600/20 to-pink-600/20 backdrop-blur-sm border border-purple-500/30 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-4 h-4 bg-slate-700/50 rounded animate-pulse" />
        <div className="h-4 w-16 bg-slate-700/50 rounded animate-pulse" />
      </div>
      <div className="h-8 w-20 bg-slate-700/50 rounded animate-pulse" />
    </div>
  );
}

export function SuggestionsSkeleton() {
  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-white/10 rounded-xl p-6">
      <div className="h-6 w-48 bg-slate-700/50 rounded animate-pulse mb-4" />
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="p-4 bg-slate-700/30 rounded-lg border border-white/10"
          >
            <div className="flex items-start gap-3">
              <div className="w-5 h-5 bg-slate-600/50 rounded animate-pulse" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-full bg-slate-600/50 rounded animate-pulse" />
                <div className="h-3 w-24 bg-slate-600/50 rounded animate-pulse" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Skeleton */}
        <div className="flex items-center justify-between mb-6">
          <div className="h-10 w-64 bg-slate-700/50 rounded animate-pulse" />
          <div className="h-10 w-32 bg-slate-700/50 rounded animate-pulse" />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-4">
            <CodeEditorSkeleton />
            <SuggestionsSkeleton />
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <MetricCardSkeleton key={i} />
              ))}
            </div>
            <ChartSkeleton />
            <ChartSkeleton />
          </div>
        </div>
      </div>
    </div>
  );
}
