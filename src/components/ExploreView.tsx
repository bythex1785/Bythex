/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Post, User } from '../types';
import PostCard from './PostCard';
import { Search, Compass, Flame, TrendingUp, Users, ArrowRight, ShieldCheck, X } from 'lucide-react';

interface ExploreViewProps {
  posts: Post[];
  creators: User[];
  onLike: (postId: string) => void;
  onRepost: (postId: string) => void;
  onBookmark: (postId: string) => void;
  onAddComment: (postId: string, content: string) => void;
  onUpdatePost: (postId: string, content: string) => void;
  currentUser: User;
  onSelectHashtag: (tag: string) => void;
  onViewProfile?: (userId: string) => void;
  onStartMessage?: (userId: string) => void;
  onSharePhotoInDM?: (recipientId: string, imageUrl: string, messageText: string) => void;
  onWatch?: (post: Post) => void;
  onBoostPost?: (postId: string) => void;
}

export default function ExploreView({
  posts,
  creators,
  onLike,
  onRepost,
  onBookmark,
  onAddComment,
  onUpdatePost,
  currentUser,
  onSelectHashtag,
  onViewProfile,
  onStartMessage,
  onSharePhotoInDM,
  onWatch,
  onBoostPost
}: ExploreViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<'all' | 'posts' | 'people'>('all');

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    // Reset to 'all' whenever search query changes
    setActiveSubTab('all');
  };

  const searchedPosts = searchQuery.trim() === ''
    ? posts
    : posts.filter(post => 
        post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );

  const searchedCreators = searchQuery.trim() === ''
    ? []
    : creators.filter(user =>
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (user.bio && user.bio.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (user.location && user.location.toLowerCase().includes(searchQuery.toLowerCase()))
      );

  const bentoThemes = [
    { tag: 'design', title: 'Design Craft', desc: 'Symmetric layout, contrast & typography guides', count: '142 posts', color: 'from-purple-100 via-fuchsia-50 to-pink-100 text-purple-950 shadow-xs' },
    { tag: 'minimalism', title: 'Minimalist Spaces', desc: 'Focus on clean modular designs & shadows', count: '98 posts', color: 'from-emerald-100 via-teal-50 to-cyan-100 text-emerald-950 shadow-xs' },
    { tag: 'art', title: 'WebGL & Generative Art', desc: 'Mathematical code shapes and creative shaders', count: '84 posts', color: 'from-fuchsia-100 via-purple-50 to-indigo-100 text-fuchsia-950 shadow-xs' },
    { tag: 'bythex', title: 'bythex Ecosystem', desc: 'Developer updates, beta releases, and guidelines', count: '298 posts', color: 'from-amber-100 via-orange-50 to-rose-100 text-amber-950 shadow-xs' }
  ];

  return (
    <div id="explore-view-root" className="flex flex-col flex-1 bg-neutral-50/10 max-h-screen overflow-y-auto min-h-screen pb-24">
      {/* Search Header Area */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-md z-10 px-5 py-4 select-none">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            {/* Mobile Logo on top-left of viewport */}
            <div 
              className="md:hidden flex items-center gap-1.5 cursor-pointer group flex-shrink-0" 
              onClick={() => {
                setSearchQuery('');
                setActiveSubTab('all');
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
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => { setSearchQuery(''); setActiveSubTab('all'); }}
                  className="absolute right-3.5 text-neutral-400 hover:text-black p-0.5 rounded-full hover:bg-neutral-200 transition-colors cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Sub-tabs segment for clean user search filters */}
          {searchQuery.trim() !== '' && (
            <div className="flex gap-1.5 border-b border-neutral-100 pt-1 select-none overflow-x-auto scrollbar-none">
              <button
                type="button"
                onClick={() => setActiveSubTab('all')}
                className={`pb-2 px-3 text-xs font-bold tracking-wide transition-all border-b-2 font-sans flex-shrink-0 cursor-pointer ${
                  activeSubTab === 'all'
                    ? 'border-black text-black'
                    : 'border-transparent text-neutral-400 hover:text-neutral-700'
                }`}
              >
                All Results
              </button>
              <button
                type="button"
                onClick={() => setActiveSubTab('people')}
                className={`pb-2 px-3 text-xs font-bold tracking-wide transition-all border-b-2 font-sans flex items-center gap-1.5 flex-shrink-0 cursor-pointer ${
                  activeSubTab === 'people'
                    ? 'border-black text-black'
                    : 'border-transparent text-neutral-400 hover:text-neutral-700'
                }`}
              >
                People / Accounts
                {searchedCreators.length > 0 && (
                  <span className="bg-neutral-100 text-neutral-800 text-[9px] px-1.5 py-0.5 rounded-full font-mono font-bold">
                    {searchedCreators.length}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setActiveSubTab('posts')}
                className={`pb-2 px-3 text-xs font-bold tracking-wide transition-all border-b-2 font-sans flex items-center gap-1.5 flex-shrink-0 cursor-pointer ${
                  activeSubTab === 'posts'
                    ? 'border-black text-black'
                    : 'border-transparent text-neutral-400 hover:text-neutral-700'
                }`}
              >
                Thoughts & Broadcasts
                {searchedPosts.length > 0 && (
                  <span className="bg-neutral-100 text-neutral-800 text-[9px] px-1.5 py-0.5 rounded-full font-mono font-bold">
                    {searchedPosts.length}
                  </span>
                )}
              </button>
            </div>
          )}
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
            <div id="aesthetic-guideline-card" className="bg-white rounded-2xl p-4 flex gap-3.5 items-start shadow-xs">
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
                    className="flex-shrink-0 w-44 bg-white rounded-xl p-3.5 flex flex-col items-center gap-2 text-center cursor-pointer hover:shadow-sm transition-all group animate-fade-in shadow-xs"
                    title={`View @${user.username}'s profile`}
                  >
                    <div className="relative">
                      <img 
                        src={user.avatar} 
                        alt={user.name} 
                        className="w-12 h-12 rounded-full object-cover border border-neutral-100 group-hover:scale-105 transition-transform"
                        referrerPolicy="no-referrer"
                      />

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

        {/* Searched Results Container */}
        {searchQuery.trim() !== '' && (
          <div className="flex flex-col gap-6">

            {/* 1. PEOPLE / CREATORS RESULT PANEL */}
            {(activeSubTab === 'all' || activeSubTab === 'people') && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-sans text-xs font-bold text-neutral-400 uppercase tracking-wider font-mono flex items-center gap-1.5">
                    <span>👥</span> People Matching "{searchQuery}"
                  </h3>
                  {activeSubTab === 'all' && searchedCreators.length > 3 && (
                    <button
                      type="button"
                      onClick={() => setActiveSubTab('people')}
                      className="font-sans text-[11px] font-bold text-neutral-500 hover:text-black cursor-pointer bg-neutral-100 hover:bg-neutral-250 py-1 px-2.5 rounded-lg transition-colors"
                    >
                      View all {searchedCreators.length}
                    </button>
                  )}
                </div>

                {searchedCreators.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {(activeSubTab === 'all' ? searchedCreators.slice(0, 3) : searchedCreators).map((user) => (
                      <div
                        key={user.id}
                        className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-sm hover:border-neutral-300 transition-all flex flex-col group relative"
                      >
                        {/* Compact creative banner decoration inside profile card */}
                        <div className="h-12 bg-neutral-100 overflow-hidden relative">
                          {user.banner ? (
                            <img src={user.banner} alt="" className="w-full h-full object-cover opacity-60" referrerPolicy="no-referrer" />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-r from-neutral-100 to-neutral-200" />
                          )}
                        </div>

                        {/* Profile Details area */}
                        <div className="p-4 pt-0 flex-grow flex flex-col">
                          {/* Shifted Avatar overlapping the banner beautifully */}
                          <div className="flex items-end justify-between -mt-6 mb-2">
                            <div className="relative">
                              <img
                                src={user.avatar}
                                alt={user.name}
                                className="w-12 h-12 rounded-full object-cover border-2 border-white bg-white ring-1 ring-neutral-200"
                                referrerPolicy="no-referrer"
                              />

                            </div>
                          </div>

                          <div className="min-w-0">
                            <h4 className="font-sans text-xs font-bold text-neutral-950 truncate flex items-center gap-1 group-hover:text-black">
                              <span 
                                className="hover:underline cursor-pointer" 
                                onClick={() => onViewProfile && onViewProfile(user.id)}
                              >
                                {user.name}
                              </span>
                              {user.isVerified && (
                                <svg className="w-3.5 h-3.5 text-blue-500 fill-current flex-shrink-0" viewBox="0 0 24 24">
                                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                                </svg>
                              )}
                            </h4>
                            <p className="font-mono text-[10px] text-neutral-400">
                              @{user.username}
                            </p>
                          </div>

                          <p className="font-sans text-xs text-neutral-600 mt-2 line-clamp-2 leading-relaxed flex-grow">
                            {user.bio || "No profile biography supplied."}
                          </p>

                          {user.location && (
                            <p className="font-mono text-[9px] text-neutral-400 mt-1 flex items-center gap-1">
                              <span>📍</span> {user.location}
                            </p>
                          )}
                        </div>

                        {/* Interactive dynamic visual action bar */}
                        <div className="px-4 pb-4 pt-2 border-t border-neutral-100 flex items-center gap-2 bg-neutral-50/50">
                          <button
                            type="button"
                            onClick={() => onViewProfile && onViewProfile(user.id)}
                            className="flex-1 bg-white hover:bg-neutral-100 text-neutral-900 border border-neutral-200 font-sans text-[11px] font-bold py-1.5 px-2 rounded-xl transition-all cursor-pointer text-center active:scale-97 select-none"
                          >
                            View Profile
                          </button>
                          {onStartMessage && (
                            <button
                              type="button"
                              onClick={() => onStartMessage(user.id)}
                              className="flex-1 bg-black hover:bg-neutral-800 text-white font-sans text-[11px] font-bold py-1.5 px-2 rounded-xl transition-all cursor-pointer text-center active:scale-97 select-none"
                            >
                              Message
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 bg-white border border-neutral-150 rounded-xl select-none">
                    <p className="font-sans text-xs text-neutral-400">No profile matches found for "{searchQuery}"</p>
                  </div>
                )}
              </div>
            )}

            {/* 2. BROADCASTS RESULT PANEL */}
            {(activeSubTab === 'all' || activeSubTab === 'posts') && (
              <div className="flex flex-col gap-3">
                <h3 className="font-sans text-xs font-bold text-neutral-400 uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <span>📝</span> Broadcasts & Thoughts Matching "{searchQuery}"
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
                        currentUser={currentUser}
                        onUpdatePost={onUpdatePost}
                        currentUserImage={currentUser.avatar}
                        onViewProfile={onViewProfile}
                        onStartMessage={onStartMessage}
                        onSharePhotoInDM={onSharePhotoInDM}
                        onBoostPost={onBoostPost}
                      />
                    ))
                  ) : (
                    <div className="text-center py-10 bg-white border border-neutral-200 rounded-xl select-none">
                      <span className="text-2xl">🔍</span>
                      <p className="font-sans text-xs text-neutral-500 mt-2">No matching posts found. Try alternative keywords.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        )}

        {/* Default Recent Broadcasts when query is empty */}
        {searchQuery.trim() === '' && (
          <div className="flex flex-col gap-4">
            <h3 className="font-sans text-xs font-bold text-neutral-400 uppercase tracking-wider font-mono">
              Recent Broadcasts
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
                    currentUser={currentUser}
                    onUpdatePost={onUpdatePost}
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
        )}
      </div>
    </div>
  );
}
