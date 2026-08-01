/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Post, User, Story } from '../types';
import PostCard from './PostCard';
import StoriesBar from './StoriesBar';
import { PenSquare, Sparkles, Filter, X, Image as ImageIcon, Link as LinkIcon, Send, Clock, Sliders, Globe, Users, ChevronDown, ChevronUp, Settings, Video } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface FeedViewProps {
  posts: Post[];
  stories: Story[];
  currentUser: User;
  followingIds: string[];
  onLike: (postId: string) => void;
  onRepost: (postId: string) => void;
  onBookmark: (postId: string) => void;
  onAddComment: (postId: string, content: string) => void;
  onPublishPost: (content: string, imageUrl: string | undefined, videoUrl: string | undefined, tagsList: string[], isOnline?: boolean, broadcastInfo?: string) => void;
  activeFilterTag: string | null;
  onClearFilter: () => void;
  onViewProfile?: (userId: string) => void;
  onViewStory: (story: Story) => void;
  onAddStory: (file: File) => void;
  onStartMessage?: (userId: string) => void;
  onSharePhotoInDM?: (recipientId: string, imageUrl: string, messageText: string) => void;
}

const PRESET_ART_IMGS = [
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=800&q=80'
];

export default function FeedView({
  posts,
  stories,
  currentUser,
  followingIds = [],
  onLike,
  onRepost,
  onBookmark,
  onAddComment,
  onPublishPost,
  activeFilterTag,
  onClearFilter,
  onViewProfile,
  onViewStory,
  onAddStory,
  onStartMessage,
  onSharePhotoInDM
}: FeedViewProps) {
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [showOnlyVideos, setShowOnlyVideos] = useState(false);
  const [feedFilter, setFeedFilter] = useState<'following' | 'all'>('following');
  const [sortMode, setSortMode] = useState<'chrono' | 'engagement'>('chrono');
  const [weights, setWeights] = useState({
    likes: 1.5,
    reposts: 2.0,
    replies: 1.0,
    gravity: 1.2
  });
  const [showSliders, setShowSliders] = useState(false);
  const [isUrlInputOpen, setIsUrlInputOpen] = useState(false);
  const [tagsInput, setTagsInput] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const [draggedFileName, setDraggedFileName] = useState('');
  const [isOnline, setIsOnline] = useState(true);
  const [broadcastInfo, setBroadcastInfo] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const processFile = (file: File) => {
    if (file && (file.type.startsWith('image/') || file.type.startsWith('video/'))) {
      const isVideo = file.type.startsWith('video/');
      const mediaUrl = URL.createObjectURL(file);
      if (isVideo) {
        setVideoUrl(mediaUrl);
      } else {
        setImageUrl(mediaUrl);
      }
      setDraggedFileName(file.name);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const selectPresetArt = (url: string) => {
    setImageUrl(url);
    setVideoUrl('');
    setDraggedFileName('Selected geometric abstract art');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    // Parse tag input (e.g., "design, minimal, space" -> ["design", "minimal", "space"])
    const parsedTags = tagsInput
      .split(',')
      .map(tag => tag.trim().toLowerCase())
      .filter(tag => tag.length > 0);

    onPublishPost(content, imageUrl || undefined, videoUrl || undefined, parsedTags, isOnline, broadcastInfo);
    
    // reset form
    setContent('');
    setImageUrl('');
    setVideoUrl('');
    setTagsInput('');
    setDraggedFileName('');
    setBroadcastInfo('');
    setIsUrlInputOpen(false);
  };

  // Feed Filtering & Ranking Algorithm
  const getPostScore = (post: Post) => {
    // Engagement base sum
    const baseScore = 
      (post.likesCount * weights.likes) + 
      (post.repostsCount * weights.reposts) + 
      (post.repliesCount * weights.replies);

    // Calculate time elapsed (hours)
    const postTime = post.timestamp || Date.now();
    const hoursElapsed = Math.max(0.1, (Date.now() - postTime) / (1000 * 60 * 60));

    // Hacker News style ranking formula: (Base Engagement + 10) / (Hours elapsed + 2)^gravity
    return (baseScore + 10) / Math.pow(hoursElapsed + 2, weights.gravity);
  };

  // Step 1: Filter posts by social follow constraints
  const sourceFiltered = posts.filter(post => {
    if (!post || !post.user) return false;
    if (feedFilter === 'following') {
      // display posts from users a person follows OR the current user
      const authorId = post.user.id;
      const currentUserId = currentUser?.id;
      return (authorId && currentUserId && authorId === currentUserId) || (authorId && followingIds.includes(authorId));
    }
    return true; // display all
  });

  // Step 2: Filter by active hashtag filter AND video filter
  const hashtagFiltered = activeFilterTag
    ? sourceFiltered.filter(post => post.tags.includes(activeFilterTag.toLowerCase()))
    : sourceFiltered;

  const videoFiltered = showOnlyVideos
    ? hashtagFiltered.filter(post => !!post.video)
    : hashtagFiltered;

  // Step 3: Sort according to chosen chronological or engagement scoring algorithm
  const filteredPosts = [...videoFiltered].sort((a, b) => {
    if (sortMode === 'chrono') {
      // strict chronological order: newest first
      const timeA = a.timestamp || 0;
      const timeB = b.timestamp || 0;
      return timeB - timeA;
    } else {
      // algorithmic engagement sorted
      const scoreA = getPostScore(a);
      const scoreB = getPostScore(b);
      if (scoreA === scoreB) {
        return (b.timestamp || 0) - (a.timestamp || 0);
      }
      return scoreB - scoreA;
    }
  });

  return (
    <div id="feed-view-root" className="flex flex-col flex-1 border-r border-neutral-200 bg-neutral-50/20 max-h-screen overflow-y-auto min-h-screen pb-24">
      {/* Feed Sticky Header */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-neutral-200 z-10 px-5 py-4 flex items-center justify-between select-none">
        <div className="flex items-center gap-3">
          {/* Logo on top-left of viewport */}
          <div 
            className="flex items-center gap-1.5 cursor-pointer group" 
            onClick={() => {
              document.getElementById('feed-view-root')?.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            title="Scroll to top"
          >
            <div className="relative w-8 h-8 rounded-lg bg-gradient-to-br from-neutral-900 to-black text-white flex items-center justify-center font-display font-black text-sm tracking-tighter shadow-sm overflow-hidden border border-neutral-700">
              <span className="z-10 relative text-xs">B</span>
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-neutral-800 via-neutral-950 to-neutral-950 opacity-100" />
              <div className="absolute inset-[1px] rounded-[7px] border border-white/10 pointer-events-none" />
            </div>
            <span className="font-display font-bold text-sm tracking-tight text-black">bythex</span>
          </div>
          <span className="text-neutral-300 font-light">|</span>

          <h1 className="font-display font-medium text-lg text-neutral-900 tracking-tight flex items-center gap-2">
            <Clock className="w-4 h-4 text-neutral-400" />
            Home Timeline
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-neutral-100 px-2 py-1 rounded-full text-[10px] font-mono font-medium text-neutral-500">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse inline-block" />
            Realtime feed sync
          </div>
          <button 
            title="Video Only"
            onClick={() => setShowOnlyVideos(!showOnlyVideos)}
            className={`p-1.5 rounded-full transition-colors cursor-pointer ${
              showOnlyVideos ? 'text-black bg-neutral-200' : 'text-neutral-500 hover:text-black hover:bg-neutral-100'
            }`}
          >
            <Video className="w-6 h-6" />
          </button>
          <button 
            title="Settings"
            className="p-1.5 text-neutral-500 hover:text-black hover:bg-neutral-100 rounded-full transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      <StoriesBar stories={stories} currentUser={currentUser} onViewProfile={onViewProfile} onViewStory={onViewStory} onAddStory={onAddStory} />

      {/* Post Creator */}
      <div className="bg-white p-5 border-b border-neutral-200">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your mind?"
            className="w-full p-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent resize-none"
            rows={2}
          />
          <div className="flex justify-end gap-2 items-center">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="text-neutral-500 hover:text-black p-2"
              title="Add Media (Photo or Video)"
            >
              <ImageIcon className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="text-neutral-500 hover:text-black p-2"
              title="Add Video"
            >
              <Video className="w-5 h-5" />
            </button>
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*,video/*"
              className="hidden"
            />
            <button
              type="submit"
              className="bg-black text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-neutral-800 transition-colors"
            >
              Publish
            </button>
          </div>
        </form>
      </div>



      {/* Hashtag filter notice container if active */}
      {activeFilterTag && (
        <div id="filter-noticer" className="bg-neutral-900 text-white flex items-center justify-between px-5 py-3 border-b border-black select-none">
          <div className="flex items-center gap-2.5 font-mono text-xs">
            <Filter className="w-4 h-4 text-neutral-400" />
            <span>Filtering posts tagged with <b>#{activeFilterTag}</b></span>
          </div>
          <button 
            onClick={onClearFilter}
            id="btn-clear-main-filter"
            className="flex items-center gap-1 font-sans text-[11px] font-bold bg-neutral-800 hover:bg-neutral-700 px-2.5 py-1 rounded-md cursor-pointer text-white"
          >
            Clear Filters
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Dynamic Content Feed Algorithm Control Panel */}
      <div id="algorithm-controller" className="bg-white border-b border-neutral-200 select-none pb-1">
        
        {/* Core Controls Row */}
        <div className="px-5 py-3.5 hidden flex-col sm:flex-row gap-3.5 items-start sm:items-center justify-between">
          
          {/* Feed Filter (Source selection) */}
          <div className="flex flex-col gap-1 bg-white">
            <span className="font-mono text-[9px] text-neutral-400 uppercase tracking-widest leading-none">Timeline Scope</span>
            <div className="flex bg-neutral-100 p-0.5 rounded-lg border border-neutral-200/50">
              <button
                type="button"
                id="btn-feed-filter-following"
                onClick={() => setFeedFilter('following')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-sans font-bold transition-all cursor-pointer ${
                  feedFilter === 'following'
                    ? 'bg-white text-black shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-800'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                Following
              </button>
              <button
                type="button"
                id="btn-feed-filter-all"
                onClick={() => setFeedFilter('all')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-sans font-bold transition-all cursor-pointer ${
                  feedFilter === 'all'
                    ? 'bg-white text-black shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-800'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                All Broadcasts
              </button>
            </div>
          </div>

          {/* Sort Algorithm Mode selection */}
          <div className="flex flex-col gap-1 w-full sm:w-auto">
            <span className="font-mono text-[9px] text-neutral-400 uppercase tracking-widest leading-none">Ranking Algorithm</span>
            <div className="flex gap-2 items-center">
              <div className="flex bg-neutral-100 p-0.5 rounded-lg border border-neutral-200/50 flex-grow sm:flex-grow-0">
                <button
                  type="button"
                  id="btn-sort-chrono"
                  onClick={() => setSortMode('chrono')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-sans font-bold transition-all cursor-pointer ${
                    sortMode === 'chrono'
                      ? 'bg-white text-black shadow-sm'
                      : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  Chronological
                </button>
                <button
                  type="button"
                  id="btn-sort-engagement"
                  onClick={() => {
                    setSortMode('engagement');
                    setShowSliders(true);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-sans font-bold transition-all cursor-pointer ${
                    sortMode === 'engagement'
                      ? 'bg-white text-black shadow-sm'
                      : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Smart Ranking
                </button>
              </div>

              {sortMode === 'engagement' && (
                <button
                  type="button"
                  id="btn-toggle-engagement-sliders"
                  onClick={() => setShowSliders(!showSliders)}
                  title="Configure algorithm parameters"
                  className={`p-2.5 rounded-lg border transition-all cursor-pointer ${
                    showSliders 
                      ? 'bg-black text-white border-black' 
                      : 'bg-white text-neutral-500 hover:bg-neutral-50 border-neutral-200'
                  }`}
                >
                  <Sliders className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

        </div>

        {/* Accordion Sliders Drawer for customizable algorithm parameters */}
        <AnimatePresence>
          {sortMode === 'engagement' && showSliders && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div id="algoritm-customizer-drawer" className="px-5 pb-5 pt-1.5 border-t border-neutral-100 bg-neutral-50/50 flex flex-col gap-4">
                
                {/* Title & Help Text */}
                <div className="flex flex-col gap-0.5">
                  <h4 className="font-display font-bold text-xs text-neutral-900 tracking-tight flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-neutral-500" />
                    Interactive Algorithm Parameters
                  </h4>
                  <p className="font-sans text-[11px] text-neutral-400">
                    Fine-tune how bythex ranks premium creators. Drag the sliders below to alter engagement coefficient weights and watch the stream re-rank in real-time.
                  </p>
                </div>

                {/* 4 Interactive Sliders Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3.5">
                  
                  {/* Like Weight Slider */}
                  <div className="flex flex-col gap-1 bg-white p-2.5 rounded-xl border border-neutral-200/50">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="font-sans font-medium text-neutral-600">Like multiplier weight</span>
                      <span className="font-mono font-bold text-neutral-900 bg-neutral-100 px-1.5 py-0.5 rounded text-[10px]">
                        x{weights.likes.toFixed(1)}
                      </span>
                    </div>
                    <input
                      id="input_weight_likes"
                      type="range"
                      min="0"
                      max="5"
                      step="0.1"
                      value={weights.likes}
                      onChange={(e) => setWeights(prev => ({ ...prev, likes: parseFloat(e.target.value) }))}
                      className="accent-neutral-900 h-1 bg-neutral-200 rounded-lg cursor-pointer w-full"
                    />
                  </div>

                  {/* Repost Weight Slider */}
                  <div className="flex flex-col gap-1 bg-white p-2.5 rounded-xl border border-neutral-200/50">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="font-sans font-medium text-neutral-600">Repost multiplier weight</span>
                      <span className="font-mono font-bold text-neutral-900 bg-neutral-100 px-1.5 py-0.5 rounded text-[10px]">
                        x{weights.reposts.toFixed(1)}
                      </span>
                    </div>
                    <input
                      id="input_weight_reposts"
                      type="range"
                      min="0"
                      max="5"
                      step="0.1"
                      value={weights.reposts}
                      onChange={(e) => setWeights(prev => ({ ...prev, reposts: parseFloat(e.target.value) }))}
                      className="accent-neutral-900 h-1 bg-neutral-200 rounded-lg cursor-pointer w-full"
                    />
                  </div>

                  {/* Reply Weight Slider */}
                  <div className="flex flex-col gap-1 bg-white p-2.5 rounded-xl border border-neutral-200/50">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="font-sans font-medium text-neutral-600">Reply multiplier weight</span>
                      <span className="font-mono font-bold text-neutral-900 bg-neutral-100 px-1.5 py-0.5 rounded text-[10px]">
                        x{weights.replies.toFixed(1)}
                      </span>
                    </div>
                    <input
                      id="input_weight_replies"
                      type="range"
                      min="0"
                      max="5"
                      step="0.1"
                      value={weights.replies}
                      onChange={(e) => setWeights(prev => ({ ...prev, replies: parseFloat(e.target.value) }))}
                      className="accent-neutral-900 h-1 bg-neutral-200 rounded-lg cursor-pointer w-full"
                    />
                  </div>

                  {/* Time Decay (Gravity) Slider */}
                  <div className="flex flex-col gap-1 bg-white p-2.5 rounded-xl border border-neutral-200/50 text-[11px]">
                    <div className="flex justify-between items-center">
                      <span className="font-sans font-medium text-neutral-600 flex items-center gap-1" title="Determines how fast older posts decay in visual prominence">
                        Gravity (Time decay factor)
                      </span>
                      <span className="font-mono font-bold text-neutral-900 bg-neutral-100 px-1.5 py-0.5 rounded text-[10px]">
                        {weights.gravity.toFixed(1)}
                      </span>
                    </div>
                    <input
                      id="input_weight_gravity"
                      type="range"
                      min="0.2"
                      max="3"
                      step="0.1"
                      value={weights.gravity}
                      onChange={(e) => setWeights(prev => ({ ...prev, gravity: parseFloat(e.target.value) }))}
                      className="accent-neutral-900 h-1 bg-neutral-200 rounded-lg cursor-pointer w-full"
                    />
                  </div>

                </div>

                {/* Reset button to clear variables */}
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => setWeights({ likes: 1.5, reposts: 2.0, replies: 1.0, gravity: 1.2 })}
                    className="font-mono text-[10px] text-neutral-400 hover:text-black font-semibold cursor-pointer border border-neutral-200 px-3 py-1.5 rounded-lg bg-white"
                  >
                    Reset defaults
                  </button>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* Standard Post Feed stream component - Removed posts as requested */}
      <div id="posts-stream" className="p-4 md:p-5 flex flex-col gap-1">
        <AnimatePresence initial={false}>
          {filteredPosts.length > 0 ? (
            filteredPosts.map((post) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              >
                <PostCard 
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
              </motion.div>
            ))
          ) : (
            <div className="text-center py-12 flex flex-col items-center gap-3">
              <span className="text-3xl">🪹</span>
              <p className="font-display font-medium text-neutral-600">No postings matching this query is visible</p>
              <button 
                onClick={onClearFilter}
                className="mt-2 text-xs font-semibold underline text-black cursor-pointer hover:text-neutral-600"
              >
                Reset timeline
              </button>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
