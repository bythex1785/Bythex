/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User } from '../types';
import { TrendingUp, Award, RefreshCw, Radio } from 'lucide-react';

interface RightSidebarProps {
  suggestions: User[];
  followingIds: string[];
  onToggleFollow: (userId: string) => void;
  trendingTags: string[];
  onTagClick: (tag: string) => void;
  activeFilterTag: string | null;
  onClearFilter: () => void;
  onViewProfile?: (userId: string) => void;
}

export default function RightSidebar({
  suggestions,
  followingIds,
  onToggleFollow,
  trendingTags,
  onTagClick,
  activeFilterTag,
  onClearFilter,
  onViewProfile
}: RightSidebarProps) {
  const [onlyVerified, setOnlyVerified] = useState(false);

  const filteredSuggestions = onlyVerified
    ? suggestions.filter((user) => user.isVerified)
    : suggestions;

  return (
    <aside id="right-sidebar" className="flex flex-col gap-6 col-span-3 h-screen sticky top-0 border-l border-neutral-200 bg-white p-5 overflow-y-auto select-none">
      {/* 1. Network Aesthetics & Integrity Index Card */}
      <div id="card-integrity" className="bg-neutral-50 rounded-2xl p-4.5 border border-neutral-200 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-400 font-bold flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-black animate-pulse" />
            Vibe Index
          </span>
          <span className="bg-black text-white text-[9px] font-mono px-1.5 py-0.5 rounded-md uppercase font-semibold">
            Optimized
          </span>
        </div>
        <div className="flex flex-col">
          <span className="font-display font-bold text-2xl tracking-tight text-neutral-900 leading-tight">1.618</span>
          <span className="font-sans text-[11px] text-neutral-500">Perfect layout layout ratio (Golden Mean)</span>
        </div>
        <div className="border-t border-neutral-200/60 pt-2.5 flex justify-between items-center text-[10px] font-mono text-neutral-400">
          <span>Active Nodes: 4 Client Threads</span>
          <span>Status: Live</span>
        </div>
      </div>

      {/* 2. Trending Hashtags */}
      <div id="card-trending" className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-sm tracking-tight text-neutral-900 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-neutral-500" />
            Trending on bythex
          </h3>
          {activeFilterTag && (
            <button 
              id="btn-clear-trending-filter"
              onClick={onClearFilter}
              className="font-sans text-[11px] font-semibold text-neutral-500 hover:text-black hover:underline cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
        <div className="flex flex-col gap-3.5">
          {trendingTags.map((tag) => {
            const isCurrent = activeFilterTag === tag;
            return (
              <div 
                key={tag}
                id={`trending-tag-${tag}`}
                onClick={() => onTagClick(tag)}
                className={`group flex flex-col p-2.5 rounded-xl border border-transparent transition-all cursor-pointer ${
                  isCurrent 
                    ? 'bg-neutral-900 text-white' 
                    : 'bg-neutral-50 hover:bg-neutral-100 border-neutral-100'
                }`}
              >
                <div className="flex justify-between items-start">
                  <span className={`font-mono text-xs font-semibold ${isCurrent ? 'text-white' : 'text-neutral-900 group-hover:text-black'}`}>
                    #{tag}
                  </span>
                  <span className={`font-mono text-[10px] ${isCurrent ? 'text-neutral-300' : 'text-neutral-400'}`}>
                    Active thread
                  </span>
                </div>
                <span className={`font-sans text-[11px] mt-0.5 ${isCurrent ? 'text-neutral-300' : 'text-neutral-500'}`}>
                  {tag === 'design' ? 'Premium typography & modular guidelines' : 
                   tag === 'bythex' ? 'Core platform values' : 
                   tag === 'minimalism' ? 'Clean visuals and whitespace' : 
                   tag === 'art' ? 'Generative WebGL sketches' : 
                   'Trending conversation thread'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Who to Follow / Creative Community */}
      <div id="card-who-to-follow" className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-sm tracking-tight text-neutral-900 flex items-center gap-2">
            <Award className="w-4 h-4 text-neutral-500" />
            Creative Circles
          </h3>
          <label className="flex items-center gap-1.5 cursor-pointer text-xs font-mono select-none text-neutral-500 hover:text-black">
            <input
              id="checkbox-filter-verified"
              type="checkbox"
              checked={onlyVerified}
              onChange={(e) => setOnlyVerified(e.target.checked)}
              className="accent-neutral-900 cursor-pointer w-3.5 h-3.5 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-500"
            />
            <span className="text-[11px] font-medium">Verified only</span>
          </label>
        </div>
        <div className="flex flex-col gap-3">
          {filteredSuggestions.length > 0 ? (
            filteredSuggestions.map((user) => {
              const isFollowing = followingIds.includes(user.id);
              return (
                <div 
                  key={user.id} 
                  id={`who-to-follow-${user.username}`}
                  className="flex items-center justify-between p-2.5 rounded-2xl border border-neutral-100 bg-neutral-50/50"
                >
                  <div 
                    onClick={() => onViewProfile && onViewProfile(user.id)}
                    className="flex items-center gap-2.5 min-w-0 cursor-pointer group"
                    title={`View @${user.username}'s profile`}
                  >
                    <div className="relative flex-shrink-0">
                      <img 
                        src={user.avatar} 
                        alt={user.name} 
                        className="w-9 h-9 rounded-full object-cover border border-neutral-200 group-hover:scale-105 transition-transform"
                        referrerPolicy="no-referrer"
                      />
                      <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 border border-white rounded-full ${
                        user.isActive || user.activeStatus === 'active'
                          ? 'bg-green-500 animate-pulse'
                          : user.activeStatus === 'away'
                            ? 'bg-amber-400'
                            : 'bg-neutral-300'
                      }`}></span>
                    </div>
                    <div className="flex flex-col min-w-0 pr-1">
                      <span className="font-sans text-xs font-bold text-neutral-900 truncate flex items-center gap-0.5 group-hover:underline">
                        {user.name}
                        {user.isVerified && <span className="text-blue-500 text-[10px] font-semibold">✓</span>}
                      </span>
                      <span className="font-mono text-[9px] text-neutral-400 truncate">
                        @{user.username}
                      </span>
                    </div>
                  </div>
                  <button
                    id={`btn-follow-${user.username}`}
                    onClick={() => onToggleFollow(user.id)}
                    className={`font-sans text-[11px] font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      isFollowing 
                        ? 'bg-neutral-200 text-neutral-800 hover:bg-neutral-300' 
                        : 'bg-black text-white hover:bg-neutral-800'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                </div>
              );
            })
          ) : (
            <div className="text-center py-6 bg-neutral-50/50 border border-neutral-200/40 rounded-2xl select-none">
              <span className="text-lg">✨</span>
              <p className="font-sans text-xs text-neutral-400 mt-1">No verified creators to show.</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
