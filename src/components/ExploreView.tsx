/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Post, User } from '../types';
import PostCard from './PostCard';
import { Search, Compass, Flame, TrendingUp, Users, ArrowRight, ShieldCheck } from 'lucide-react';

interface ExploreViewProps {
  posts: Post[];
  creators: User[];
  onLike: (postId: string) => void;
  onRepost: (postId: string) => void;
  onBookmark: (postId: string) => void;
  onAddComment: (postId: string, content: string) => void;
  currentUser: User;
  onSelectHashtag: (tag: string) => void;
  onViewProfile?: (userId: string) => void;
  onStartMessage?: (userId: string) => void;
  onSharePhotoInDM?: (recipientId: string, imageUrl: string, messageText: string) => void;
}

export default function ExploreView({
  posts,
  creators,
  onLike,
  onRepost,
  onBookmark,
  onAddComment,
  currentUser,
  onSelectHashtag,
  onViewProfile,
  onStartMessage,
  onSharePhotoInDM
}: ExploreViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const searchedPosts = searchQuery.trim() === ''
    ? posts
    : posts.filter(post => 
        post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );

  const bentoThemes = [
    { tag: 'design', title: 'Design Craft', desc: 'Symmetric layout, contrast & typography guides', count: '142 posts', color: 'from-amber-100 to-orange-50 text-amber-900 border-amber-200' },
    { tag: 'minimalism', title: 'Minimalist Spaces', desc: 'Focus on pure bone white designs & minimal shadows', count: '98 posts', color: 'from-zinc-100 to-neutral-50 text-neutral-800 border-neutral-200' },
    { tag: 'art', title: 'WebGL & Generative Art', desc: 'Mathematical code shapes and creative shaders', count: '84 posts', color: 'from-fuchsia-100 to-indigo-50 text-indigo-900 border-fuchsia-200' },
    { tag: 'bythex', title: 'bythex Ecosystem', desc: 'Developer updates, beta releases, and guidelines', count: '298 posts', color: 'from-blue-100 to-cyan-50 text-blue-900 border-blue-200' }
  ];

  return (
    <div id="explore-view-root" className="flex flex-col flex-1 border-r border-neutral-200 bg-neutral-50/10 max-h-screen overflow-y-auto min-h-screen pb-24">
      {/* Search Header Area */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-neutral-200 z-10 px-5 py-4 select-none">
        <div className="flex items-center gap-3">
          {/* Mobile Logo on top-left of viewport */}
          <div 
            className="md:hidden flex items-center gap-1.5 cursor-pointer group flex-shrink-0" 
            onClick={() => {
              setSearchQuery('');
              document.getElementById('explore-view-root')?.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            title="Reset search / Scroll to top"
          >
            <div className="relative w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center font-mono font-black text-sm tracking-tighter shadow-sm overflow-hidden">
              <span className="z-10 relative text-xs">X</span>
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-neutral-800 via-neutral-950 to-neutral-950 opacity-100" />
              <div className="absolute inset-[1px] rounded-[7px] border border-white/20 pointer-events-none" />
            </div>
            <span className="font-display font-bold text-sm tracking-tight text-neutral-900 group-hover:text-black transition-colors">bythex</span>
          </div>
          <span className="md:hidden text-neutral-250 font-light text-neutral-300 flex-shrink-0">|</span>

          <div className="relative flex-grow flex items-center">
            <Search className="absolute left-3.5 w-4 h-4 text-neutral-400" />
            <input
              id="explore-search-input"
              type="text"
              placeholder="Search by thoughts, creators, or hashtags (e.g., #minimalism, amelia)..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="w-full bg-neutral-100 hover:bg-neutral-200/70 focus:bg-white text-sm text-neutral-900 border border-transparent focus:border-neutral-300 focus:outline-none pl-11 pr-4 py-2.5 rounded-xl font-sans transition-all"
            />
          </div>
        </div>
      </header>

      <div className="p-5 flex flex-col gap-6">
        {/* If no search input, show standard elegant explore bento design */}
        {searchQuery.trim() === '' && (
          <>
            {/* Bento Grid layout */}
            <div className="flex flex-col gap-3.5 select-none">
              <h3 className="font-display font-bold text-sm text-neutral-900 flex items-center gap-2">
                <Compass className="w-4 h-4 text-neutral-500" />
                Explore Grid Systems
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {bentoThemes.map((bento) => (
                  <div
                    key={bento.tag}
                    id={`bento-theme-${bento.tag}`}
                    onClick={() => onSelectHashtag(bento.tag)}
                    className={`p-4 rounded-2xl border bg-gradient-to-br cursor-pointer hover:scale-[1.01] hover:shadow-sm transition-all flex flex-col justify-between h-32 ${bento.color}`}
                  >
                    <div>
                      <span className="font-mono text-[9px] font-bold tracking-wider uppercase opacity-80">
                        {bento.count}
                      </span>
                      <h4 className="font-display font-bold text-sm md:text-base tracking-tight mt-1">
                        {bento.title}
                      </h4>
                      <p className="font-sans text-xs opacity-80 mt-1 leading-snug">
                        {bento.desc}
                      </p>
                    </div>
                    <span className="font-mono text-[10px] font-semibold flex items-center gap-1 self-end mt-2 opacity-90 group-hover:underline">
                      Explore Board
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Aesthetic Guideline Tip Card */}
            <div id="aesthetic-guideline-card" className="bg-white border border-neutral-200/80 rounded-2xl p-4 flex gap-3.5 items-start">
              <div className="w-9 h-9 bg-black rounded-lg text-white flex items-center justify-center font-bold text-xs">
                AI
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-sans text-xs font-bold text-neutral-900 flex items-center gap-1">
                  Aesthetic Guidelines
                  <ShieldCheck className="w-3.5 h-3.5 text-black" />
                </h4>
                <p className="font-sans text-xs text-neutral-600 leading-relaxed mt-1">
                  bythex is governed by visual cleanliness. Keep your text lines segmented with whitespace, align paragraphs carefully, and favor black-and-white high-contrast media visuals to preserve the canvas structure.
                </p>
              </div>
            </div>

            {/* Simulated Creators carousel */}
            <div className="flex flex-col gap-3 select-none">
              <h3 className="font-display font-bold text-sm text-neutral-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-neutral-500" />
                Verifiably Curated Creators
              </h3>
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
                {creators.map((user) => (
                  <div 
                    key={user.id}
                    id={`explore-creator-${user.username}`}
                    onClick={() => onViewProfile && onViewProfile(user.id)}
                    className="flex-shrink-0 w-44 bg-white border border-neutral-200 rounded-xl p-3.5 flex flex-col items-center gap-2 text-center cursor-pointer hover:border-neutral-400 hover:shadow-sm transition-all group"
                    title={`View @${user.username}'s profile`}
                  >
                    <div className="relative">
                      <img 
                        src={user.avatar} 
                        alt={user.name} 
                        className="w-12 h-12 rounded-full object-cover border border-neutral-100 group-hover:scale-105 transition-transform"
                        referrerPolicy="no-referrer"
                      />
                      <span className={`absolute bottom-0 right-0 w-3.5 h-3.5 border-2 border-white rounded-full ${
                        user.isActive || user.activeStatus === 'active'
                          ? 'bg-green-500 animate-pulse'
                          : user.activeStatus === 'away'
                            ? 'bg-amber-400'
                            : 'bg-neutral-300'
                      }`} title={user.isActive || user.activeStatus === 'active' ? "Online Now" : user.activeStatus === 'away' ? "Away" : "Offline"}></span>
                    </div>
                    <div>
                      <h4 className="font-sans text-xs font-bold text-neutral-950 truncate max-w-[140px] group-hover:underline">
                        {user.name}
                      </h4>
                      <p className="font-mono text-[10px] text-neutral-400">
                        @{user.username}
                      </p>
                    </div>
                    <span className="font-sans text-[10px] text-neutral-500 line-clamp-2 leading-snug">
                      {user.bio}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Searched Results List */}
        <div className="flex flex-col gap-4">
          <h3 className="font-sans text-xs font-bold text-neutral-400 uppercase tracking-wider font-mono">
            {searchQuery.trim() === '' ? 'Recent Broadcasts' : `Search Results for "${searchQuery}"`}
          </h3>
          <div className="flex flex-col gap-1">
            {searchedPosts.length > 0 ? (
              searchedPosts.map((post) => (
                <PostCard 
                  key={post.id}
                  post={post}
                  onLike={onLike}
                  onRepost={onRepost}
                  onBookmark={onBookmark}
                  onAddComment={onAddComment}
                  currentUserImage={currentUser.avatar}
                  onViewProfile={onViewProfile}
                  onStartMessage={onStartMessage}
                  onSharePhotoInDM={onSharePhotoInDM}
                />
              ))
            ) : (
              <div className="text-center py-10 bg-white border border-neutral-200 rounded-xl">
                <span className="text-2xl">🔍</span>
                <p className="font-sans text-xs text-neutral-500 mt-2">No matching posts found. Try alternative keywords.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
