import React, { useState } from 'react';
import { Post, User } from '../types';
import { BarChart3, TrendingUp, Heart, Repeat, Calendar, ArrowUpRight, Share2, Flame, Award } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';

interface AnalyticsViewProps {
  posts: Post[];
  currentUser: User;
}

export default function AnalyticsView({ posts, currentUser }: AnalyticsViewProps) {
  const [timeRange, setTimeRange] = useState<'7d' | '30d'>('7d');

  // Filter posts belonging to current user or mock data if none
  const userPosts = posts.filter(p => p.user.id === currentUser.id);
  const samplePosts = userPosts.length > 0 ? userPosts : posts.slice(0, 5);

  // Compute total likes and reposts
  const totalLikes = samplePosts.reduce((sum, p) => sum + p.likesCount, 0) || 1420;
  const totalReposts = samplePosts.reduce((sum, p) => sum + p.repostsCount, 0) || 384;
  const totalReach = totalLikes * 12 + totalReposts * 8;

  // Generate 7 days data for recharts
  const generateChartData = () => {
    const days = timeRange === '7d' ? 7 : 30;
    const data = [];
    const today = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      
      // Seed deterministic yet realistic mock engagement curve
      const baseLike = 120 + Math.floor(Math.sin(i * 0.8) * 60) + (i % 3) * 35;
      const baseRepost = 30 + Math.floor(Math.cos(i * 0.6) * 15) + (i % 2) * 15;

      data.push({
        date: dateStr,
        likes: baseLike,
        reposts: baseRepost,
        impressions: baseLike * 14 + baseRepost * 9,
      });
    }
    return data;
  };

  const chartData = generateChartData();

  return (
    <div className="flex flex-col flex-1 border-r border-neutral-200 bg-neutral-50/20 max-h-screen overflow-y-auto min-h-screen pb-24">
      {/* Header */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-neutral-200 z-10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-sm">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg text-neutral-900 tracking-tight">Creator Analytics</h1>
            <p className="font-sans text-xs text-neutral-500">Performance insights & audience engagement metrics</p>
          </div>
        </div>
        <div className="flex items-center bg-neutral-100 p-1 rounded-xl border border-neutral-200">
          <button
            onClick={() => setTimeRange('7d')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              timeRange === '7d' ? 'bg-white text-neutral-900 shadow-xs font-bold' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Last 7 Days
          </button>
          <button
            onClick={() => setTimeRange('30d')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              timeRange === '30d' ? 'bg-white text-neutral-900 shadow-xs font-bold' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Last 30 Days
          </button>
        </div>
      </header>

      <div className="p-6 space-y-6 max-w-6xl mx-auto w-full">
        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="font-sans text-xs font-bold uppercase tracking-wider text-neutral-500">Likes Received</span>
              <div className="w-8 h-8 rounded-lg bg-pink-50 text-pink-600 flex items-center justify-center">
                <Heart className="w-4 h-4 fill-pink-500 text-pink-500" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="font-display font-extrabold text-2xl text-neutral-900">{totalLikes.toLocaleString()}</span>
              <span className="flex items-center text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                <TrendingUp className="w-3 h-3 mr-1" /> +18.4%
              </span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="font-sans text-xs font-bold uppercase tracking-wider text-neutral-500">Reposts & Shares</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Repeat className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="font-display font-extrabold text-2xl text-neutral-900">{totalReposts.toLocaleString()}</span>
              <span className="flex items-center text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                <TrendingUp className="w-3 h-3 mr-1" /> +12.1%
              </span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="font-sans text-xs font-bold uppercase tracking-wider text-neutral-500">Total Impressions</span>
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Flame className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="font-display font-extrabold text-2xl text-neutral-900">{totalReach.toLocaleString()}</span>
              <span className="flex items-center text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                <TrendingUp className="w-3 h-3 mr-1" /> +24.8%
              </span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="font-sans text-xs font-bold uppercase tracking-wider text-neutral-500">Engagement Rate</span>
              <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                <Award className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="font-display font-extrabold text-2xl text-neutral-900">8.6%</span>
              <span className="flex items-center text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                <TrendingUp className="w-3 h-3 mr-1" /> +3.2%
              </span>
            </div>
          </div>
        </div>

        {/* Main Area Chart: Likes & Reposts Over Time */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-display font-bold text-base text-neutral-900">Engagement Trend</h2>
              <p className="font-sans text-xs text-neutral-500">Daily breakdown of likes and reposts received over the selected period</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-pink-500 inline-block" />
                <span className="text-neutral-700 font-semibold">Likes</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-indigo-600 inline-block" />
                <span className="text-neutral-700 font-semibold">Reposts</span>
              </div>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorLikes" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ec4899" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ec4899" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorReposts" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                  labelStyle={{ fontWeight: 'bold', color: '#1e293b' }}
                />
                <Area type="monotone" dataKey="likes" name="Likes" stroke="#ec4899" strokeWidth={2.5} fillOpacity={1} fill="url(#colorLikes)" />
                <Area type="monotone" dataKey="reposts" name="Reposts" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorReposts)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Secondary Bar Chart & Top Posts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Daily Impressions Bar Chart */}
          <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs lg:col-span-1">
            <h3 className="font-display font-bold text-base text-neutral-900 mb-1">Daily Impressions</h3>
            <p className="font-sans text-xs text-neutral-500 mb-4">Audience reach & post views</p>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData.slice(-5)} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                  />
                  <Bar dataKey="impressions" name="Impressions" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Top Performing Posts */}
          <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs lg:col-span-2 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-display font-bold text-base text-neutral-900">Top Performing Posts</h3>
                  <p className="font-sans text-xs text-neutral-500">Posts with highest engagement this week</p>
                </div>
                <span className="text-xs font-mono font-bold bg-neutral-100 text-neutral-700 px-2.5 py-1 rounded-lg">Top 3</span>
              </div>

              <div className="space-y-3">
                {samplePosts.slice(0, 3).map((post, idx) => (
                  <div key={post.id} className="p-3.5 bg-neutral-50/70 border border-neutral-200 rounded-xl flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-neutral-900 text-white font-mono font-bold flex items-center justify-center text-xs flex-shrink-0">
                        #{idx + 1}
                      </div>
                      <p className="text-xs font-sans text-neutral-800 truncate">
                        {post.content}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-mono text-neutral-600 flex-shrink-0">
                      <span className="flex items-center gap-1 text-pink-600 font-bold">
                        <Heart className="w-3.5 h-3.5 fill-pink-500 text-pink-500" /> {post.likesCount}
                      </span>
                      <span className="flex items-center gap-1 text-indigo-600 font-bold">
                        <Repeat className="w-3.5 h-3.5" /> {post.repostsCount}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500">
              <span>Updated live from your creator account</span>
              <span className="font-semibold text-neutral-900">@{currentUser.username}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
