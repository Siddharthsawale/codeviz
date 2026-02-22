'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import { 
  Code2, TrendingUp, TrendingDown, Activity, Zap, Clock, 
  FileCode, Users, GitBranch, AlertCircle, CheckCircle2, 
  Star, Award, Target, BarChart3, Cpu, Database
} from 'lucide-react';
import Link from 'next/link';

interface Project {
  id: string;
  name: string;
  language: string;
  lines: number;
  complexity: number;
  lastUpdated: string;
  status: 'excellent' | 'good' | 'needs-work';
}

export default function DashboardPage() {
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d'>('30d');
  const [projects] = useState<Project[]>([
    { id: '1', name: 'Frontend App', language: 'TypeScript', lines: 15234, complexity: 8.2, lastUpdated: '2h ago', status: 'excellent' },
    { id: '2', name: 'API Service', language: 'Python', lines: 8934, complexity: 6.5, lastUpdated: '5h ago', status: 'good' },
    { id: '3', name: 'Mobile App', language: 'React Native', lines: 12345, complexity: 9.1, lastUpdated: '1d ago', status: 'needs-work' },
    { id: '4', name: 'Backend Service', language: 'Go', lines: 6789, complexity: 5.3, lastUpdated: '3h ago', status: 'excellent' },
  ]);

  const codeActivityData = [
    { day: 'Mon', commits: 45, lines: 1200, reviews: 12 },
    { day: 'Tue', commits: 52, lines: 1450, reviews: 15 },
    { day: 'Wed', commits: 38, lines: 980, reviews: 10 },
    { day: 'Thu', commits: 61, lines: 1650, reviews: 18 },
    { day: 'Fri', commits: 48, lines: 1320, reviews: 14 },
    { day: 'Sat', commits: 25, lines: 650, reviews: 6 },
    { day: 'Sun', commits: 20, lines: 520, reviews: 5 },
  ];

  const complexityData = [
    { name: 'Frontend', value: 8.2 },
    { name: 'Backend', value: 6.5 },
    { name: 'Mobile', value: 9.1 },
    { name: 'Infrastructure', value: 5.3 },
  ];

  const performanceData = [
    { metric: 'Code Quality', value: 92 },
    { metric: 'Test Coverage', value: 85 },
    { metric: 'Performance', value: 88 },
    { metric: 'Security', value: 95 },
    { metric: 'Maintainability', value: 90 },
    { metric: 'Documentation', value: 78 },
  ];

  const languageDistribution = [
    { name: 'TypeScript', value: 35, color: '#3178c6' },
    { name: 'Python', value: 25, color: '#3776ab' },
    { name: 'JavaScript', value: 20, color: '#f7df1e' },
    { name: 'Go', value: 12, color: '#00add8' },
    { name: 'Other', value: 8, color: '#6b7280' },
  ];

  const COLORS = ['#8b5cf6', '#ec4899', '#3b82f6', '#10b981'];

  const totalLines = projects.reduce((sum, p) => sum + p.lines, 0);
  const avgComplexity = projects.reduce((sum, p) => sum + p.complexity, 0) / projects.length;
  const totalCommits = codeActivityData.reduce((sum, d) => sum + d.commits, 0);
  const totalReviews = codeActivityData.reduce((sum, d) => sum + d.reviews, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
              <BarChart3 className="w-10 h-10 text-purple-400" />
              Analytics Dashboard
            </h1>
            <p className="text-gray-400">Comprehensive insights into your codebase</p>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/collab"
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-purple-500/50 transition-all"
            >
              Go to Editor
            </Link>
          </div>
        </motion.div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { icon: FileCode, label: 'Total Lines', value: totalLines.toLocaleString(), color: 'purple', trend: '+12%' },
            { icon: Activity, label: 'Avg Complexity', value: avgComplexity.toFixed(1), color: 'blue', trend: '-5%' },
            { icon: GitBranch, label: 'Commits', value: totalCommits.toString(), color: 'green', trend: '+23%' },
            { icon: Users, label: 'Code Reviews', value: totalReviews.toString(), color: 'pink', trend: '+18%' },
          ].map((metric, index) => (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05, y: -5 }}
              className={`p-6 bg-gradient-to-br from-${metric.color}-600/20 to-${metric.color}-500/10 backdrop-blur-sm border border-${metric.color}-500/30 rounded-2xl`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 bg-gradient-to-br from-${metric.color}-500 to-${metric.color}-600 rounded-xl flex items-center justify-center`}>
                  <metric.icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex items-center gap-1 text-green-400">
                  <TrendingUp className="w-4 h-4" />
                  <span className="text-sm font-medium">{metric.trend}</span>
                </div>
              </div>
              <div className="text-3xl font-bold text-white mb-1">{metric.value}</div>
              <div className="text-gray-400 text-sm">{metric.label}</div>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Code Activity Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2 bg-slate-800/50 backdrop-blur-sm border border-white/10 rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Activity className="w-6 h-6 text-purple-400" />
                Code Activity
              </h2>
              <div className="flex gap-2">
                {(['7d', '30d', '90d'] as const).map((period) => (
                  <button
                    key={period}
                    onClick={() => setSelectedPeriod(period)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      selectedPeriod === period
                        ? 'bg-purple-600 text-white'
                        : 'bg-white/5 text-gray-400 hover:bg-white/10'
                    }`}
                  >
                    {period}
                  </button>
                ))}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={codeActivityData}>
                <defs>
                  <linearGradient id="colorCommits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorLines" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ec4899" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#ec4899" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="day" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '0.5rem',
                  }}
                />
                <Area type="monotone" dataKey="commits" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorCommits)" />
                <Area type="monotone" dataKey="lines" stroke="#ec4899" fillOpacity={1} fill="url(#colorLines)" />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Performance Radar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-slate-800/50 backdrop-blur-sm border border-white/10 rounded-2xl p-6"
          >
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <Target className="w-6 h-6 text-purple-400" />
              Code Quality
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={performanceData}>
                <PolarGrid stroke="#374151" />
                <PolarAngleAxis dataKey="metric" stroke="#9ca3af" tick={{ fontSize: 12 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} stroke="#9ca3af" />
                <Radar
                  name="Score"
                  dataKey="value"
                  stroke="#8b5cf6"
                  fill="#8b5cf6"
                  fillOpacity={0.6}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '0.5rem',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Language Distribution */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-800/50 backdrop-blur-sm border border-white/10 rounded-2xl p-6"
          >
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <Code2 className="w-6 h-6 text-purple-400" />
              Language Distribution
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={languageDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${percent ? (percent * 100).toFixed(0) : 0}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {languageDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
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
          </motion.div>

          {/* Projects List */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-800/50 backdrop-blur-sm border border-white/10 rounded-2xl p-6"
          >
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <Database className="w-6 h-6 text-purple-400" />
              Recent Projects
            </h2>
            <div className="space-y-4">
              {projects.map((project, index) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.02, x: 5 }}
                  className="p-4 bg-white/5 rounded-xl border border-white/10 hover:border-purple-500/50 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${
                        project.status === 'excellent' ? 'bg-green-500' :
                        project.status === 'good' ? 'bg-yellow-500' : 'bg-red-500'
                      }`} />
                      <h3 className="text-white font-semibold">{project.name}</h3>
                    </div>
                    <span className="text-gray-400 text-sm">{project.language}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-4 text-gray-400">
                      <span>{project.lines.toLocaleString()} lines</span>
                      <span>Complexity: {project.complexity}</span>
                    </div>
                    <span className="text-gray-500">{project.lastUpdated}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
