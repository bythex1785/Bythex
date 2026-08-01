/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Post, Comment, User } from '../types';
import { Heart, MessageCircle, Repeat2, Bookmark, Send, Image as ImageIcon, Mail, Globe, ArrowLeft, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MOCK_USERS } from '../data/mockData';

interface PostCardProps {
  key?: React.Key;
  post: Post;
  onLike: (postId: string) => void;
  onRepost: (postId: string) => void;
  onBookmark: (postId: string) => void;
  onAddComment: (postId: string, content: string) => void;
  currentUserImage: string;
  onViewProfile?: (userId: string) => void;
  onStartMessage?: (userId: string) => void;
  onSharePhotoInDM?: (recipientId: string, imageUrl: string, messageText: string) => void;
}

export default function PostCard({
  post,
  onLike,
  onRepost,
  onBookmark,
  onAddComment,
  currentUserImage,
  onViewProfile,
  onStartMessage,
  onSharePhotoInDM
}: PostCardProps) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [imageError, setImageError] = useState(false);
  const [showReactionMenu, setShowReactionMenu] = useState(false);
  const [reactionMenuPos, setReactionMenuPos] = useState({ x: 0, y: 0 });
  
  // State for Send Photo to Partner flow
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedRecipientId, setSelectedRecipientId] = useState('');
  const [shareMessage, setShareMessage] = useState('');

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setReactionMenuPos({ x: e.clientX, y: e.clientY });
    setShowReactionMenu(true);
  };

  // Set default recipient from matching developer partners
  const partnersList = Object.values(MOCK_USERS).filter(u => u.avatar !== currentUserImage);
  
  React.useEffect(() => {
    if (partnersList.length > 0 && !selectedRecipientId) {
      setSelectedRecipientId(partnersList[0].id);
    }
  }, [partnersList, selectedRecipientId]);

  React.useEffect(() => {
    if (!showComments) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowComments(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    // Suppress background page scroll when full screen discussion overlay is active
    const originalStyle = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalStyle || 'unset';
    };
  }, [showComments]);

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(post.id, commentText.trim());
    setCommentText('');
  };

  const author = post.originalAuthor || post.user;

  return (
    <div 
      id={`post-card-${post.id}`}
      className="bg-white border border-neutral-200 rounded-2xl p-5 mb-4 hover:shadow-sm transition-all duration-200"
    >
      {/* Repost Header Indicator */}
      {post.originalAuthor && (
        <div id={`repost-indicator-${post.id}`} className="flex items-center gap-1.5 text-neutral-400 font-mono text-[10px] mb-2 px-1">
          <Repeat2 className="w-3.5 h-3.5" />
          <span>reposted by @{post.user.username}</span>
        </div>
      )}

      {/* Main Post Content Section */}
      <div className="flex gap-4">
        {/* User Avatar */}
        <div className="flex-shrink-0">
          <div 
            onClick={() => onViewProfile && onViewProfile(author.id)}
            className="relative cursor-pointer group/avatar"
            title={`View @${author.username}'s profile`}
          >
            <img 
              src={author.avatar} 
              alt={author.name} 
              className="w-11 h-11 rounded-full object-cover border border-neutral-200/60 group-hover/avatar:scale-105 transition-transform"
              referrerPolicy="no-referrer"
            />

          </div>
        </div>

        {/* Content Details */}
        <div className="flex-grow min-w-0">
          {/* Header metadata */}
          <div className="flex items-center justify-between mb-1.5 gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span 
                onClick={() => onViewProfile && onViewProfile(author.id)}
                className="font-sans text-sm font-bold text-neutral-900 tracking-tight cursor-pointer hover:underline"
                title={`View @${author.username}'s profile`}
              >
                {author.name}
              </span>
              {author.isVerified && (
                <span className="text-blue-500 text-[11px] font-bold">✓</span>
              )}
              <span className="font-mono text-[11px] text-neutral-400">
                @{author.username}
              </span>
              <span className="text-neutral-300 text-[10px]">•</span>
              <span className="font-mono text-[10px] text-neutral-400">
                {post.createdAt}
              </span>
            </div>

            {/* Live broadcast online indicators */}
            {post.isOnline !== false ? (
              <div className="flex items-center gap-1 bg-green-50 border border-green-100 text-[9px] font-mono font-bold text-green-600 px-2 py-0.5 rounded-full select-none" title="Active live broadcast">
                <Globe className="w-2.5 h-2.5 text-green-500 animate-pulse" />
                <span className="hidden sm:inline">ACTIVE ONLINE</span>
                <span className="w-1 h-1 bg-green-500 rounded-full animate-ping" />
              </div>
            ) : (
              <div className="flex items-center gap-1 bg-neutral-100 border border-neutral-200 text-[9px] font-mono font-bold text-neutral-500 px-2 py-0.5 rounded-full select-none" title="Sandbox draft post">
                <span className="hidden sm:inline">SANDBOX DRAFT</span>
              </div>
            )}
          </div>

          {/* Actual text body with interactive hashtags highlight */}
          <p className="font-sans text-sm md:text-base leading-relaxed text-neutral-800 whitespace-pre-line break-words mb-3.5">
            {post.content}
          </p>

          {/* Optional Attached Broadcast Information banner card */}
          {post.isOnline !== false && post.broadcastInfo && (
            <div className="flex gap-2.5 items-start bg-green-50/40 border border-green-100/70 p-3 rounded-xl mb-3.5 select-none animate-fade-in">
              <span className="p-1 rounded-md bg-green-500/10 text-green-600 font-bold" title="Broadcast Source Information">📡</span>
              <div className="flex-grow leading-tight">
                <span className="font-mono text-[9px] text-green-600 font-extrabold uppercase tracking-widest block mb-0.5">
                  Broadcast Signal Details
                </span>
                <p className="font-mono text-[11px] text-neutral-700 leading-normal break-all">
                  {post.broadcastInfo}
                </p>
              </div>
            </div>
          )}

          {/* Optional inline Tags */}
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3.5">
              {post.tags.map((tag) => (
                <span 
                  key={tag}
                  className="font-mono text-[10px] bg-neutral-100 hover:bg-neutral-200 text-neutral-600 px-2 py-0.5 rounded-md transition-colors"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Optional Media Image/Video attachment */}
          {(post.image || post.video) && (
            <div className="flex flex-col gap-2">
              {post.video && (
                <div className="relative group overflow-hidden rounded-xl border border-neutral-100 bg-neutral-50 max-h-96" onDoubleClick={handleDoubleClick}>
                  <video src={post.video} className="w-full h-full object-cover select-none" controls />
                </div>
              )}
              {post.image && (!imageError) && (
                <div className="relative group overflow-hidden rounded-xl border border-neutral-100 bg-neutral-50 max-h-96" onDoubleClick={handleDoubleClick}>
                  <img 
                    src={post.image} 
                    alt="Post Media" 
                    className="w-full h-full object-cover select-none transition-transform duration-300 group-hover:scale-[1.01]"
                    onError={() => setImageError(true)}
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}
              {/* Send message to partner overlay - only shows if at least one media exists */}
              <div className="absolute top-3.5 right-3.5 flex gap-2">
                <button
                  type="button"
                  id={`btn-share-photo-${post.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowShareModal(true);
                  }}
                  className="bg-black/85 hover:bg-black text-white text-[11px] font-sans font-semibold px-3 py-1.5 rounded-xl flex items-center gap-1.5 shadow-md border border-white/20 transition-all active:scale-95 cursor-pointer"
                  title="Send message to developer partner with this media"
                >
                  <Send className="w-3 h-3 text-white" />
                  <span>Send to Partner</span>
                </button>
              </div>
            </div>
          )}

          {/* Interactive footer actions toolbar */}
          <div className="flex items-center justify-between text-neutral-500 pt-1.5 border-t border-neutral-100/50">
            {/* 1. Comment Toggle Trigger */}
            <button 
              id={`btn-toggle-comments-${post.id}`}
              onClick={() => setShowComments(!showComments)}
              className={`flex items-center gap-1.5 text-xs hover:text-black transition-colors py-1 cursor-pointer group ${
                showComments ? 'text-black font-semibold' : ''
              }`}
            >
              <div className="p-1.5 rounded-lg group-hover:bg-neutral-100 transition-colors">
                <MessageCircle className="w-4 h-4" />
              </div>
              <span className="font-mono text-[11px]">{post.comments.length}</span>
            </button>

            {/* 2. Repost Action Trigger */}
            <button 
              id={`btn-repost-${post.id}`}
              onClick={() => onRepost(post.id)}
              className={`flex items-center gap-1.5 text-xs transition-colors py-1 cursor-pointer group ${
                post.isReposted ? 'text-green-600 font-semibold' : 'hover:text-green-600'
              }`}
            >
              <div className={`p-1.5 rounded-lg transition-colors ${
                post.isReposted ? 'bg-green-50' : 'group-hover:bg-green-50'
              }`}>
                <Repeat2 className="w-4 h-4" />
              </div>
              <span className="font-mono text-[11px]">{post.repostsCount}</span>
            </button>

            {/* 3. Like Action with interactive heart icon */}
            <button 
              id={`btn-like-${post.id}`}
              onClick={() => onLike(post.id)}
              className={`flex items-center gap-1.5 text-xs transition-colors py-1 cursor-pointer group ${
                post.isLiked ? 'text-red-500 font-bold' : 'hover:text-red-500'
              }`}
            >
              <div className={`p-1.5 rounded-lg transition-colors ${
                post.isLiked ? 'bg-red-50' : 'group-hover:bg-red-50'
              }`}>
                <Heart className={`w-4 h-4 ${post.isLiked ? 'fill-red-500' : ''}`} />
              </div>
              <span className="font-mono text-[11px]">{post.likesCount}</span>
            </button>

            {/* 4. Bookmark Action */}
            <button 
              id={`btn-bookmark-${post.id}`}
              onClick={() => onBookmark(post.id)}
              className={`flex items-center gap-1.5 text-xs transition-colors py-1 cursor-pointer group ${
                post.isBookmarked ? 'text-blue-600 font-semibold' : 'hover:text-blue-600'
              }`}
            >
              <div className={`p-1.5 rounded-lg transition-colors ${
                post.isBookmarked ? 'bg-blue-50' : 'group-hover:bg-blue-50'
              }`}>
                <Bookmark className={`w-4 h-4 ${post.isBookmarked ? 'fill-blue-600' : ''}`} />
              </div>
            </button>

            {/* 5. Direct Message Action */}
            {onStartMessage && (
              <button
                id={`btn-message-author-${post.id}`}
                onClick={() => onStartMessage(author.id)}
                className="flex items-center gap-1.5 text-xs hover:text-indigo-600 transition-colors py-1 cursor-pointer group"
                title={`Message @${author.username}`}
              >
                <div className="p-1.5 rounded-lg group-hover:bg-indigo-50 transition-colors">
                  <Mail className="w-4 h-4 text-neutral-500 group-hover:text-indigo-600" />
                </div>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Full-Screen Comments/Discussion Thread Overlay */}
      <AnimatePresence>
        {showComments && (
          <div 
            className="fixed inset-0 bg-neutral-950/50 backdrop-blur-sm z-50 flex items-center justify-center p-0 md:p-6 select-none"
            onClick={() => setShowComments(false)}
          >
            <motion.div
              id={`comments-full-screen-${post.id}`}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full h-full md:h-[90vh] md:max-w-2xl md:rounded-3xl shadow-2xl flex flex-col overflow-hidden text-left border border-neutral-150 select-text"
            >
              {/* Modal Navigation Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-100 bg-white sticky top-0 z-10 select-none">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowComments(false)}
                    className="flex items-center gap-1.5 font-sans font-bold text-xs text-neutral-600 hover:text-neutral-900 py-1.5 px-3 rounded-lg bg-neutral-50 hover:bg-neutral-100 transition-all cursor-pointer"
                    title="Back to stream"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-neutral-500" />
                    <span>Back</span>
                  </button>
                  <span className="h-4 w-[1px] bg-neutral-200"></span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-display font-semibold text-xs tracking-tight text-neutral-900">
                      Thread Discussion
                    </span>
                    <span className="font-mono text-[9px] bg-neutral-100 text-neutral-500 font-bold px-2 py-0.5 rounded-full">
                      {post.comments.length}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono text-[8px] text-neutral-400 hidden sm:inline-block uppercase tracking-wider uppercase">
                    Press ESC to close
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowComments(false)}
                    className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-all cursor-pointer"
                    title="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Scrollable Core Thread Timelines */}
              <div className="flex-1 overflow-y-auto p-5 md:p-7 space-y-6 scrollbar-thin">
                
                {/* 1. Context Box: The original parent Post Card */}
                <div className="bg-neutral-50/75 border border-neutral-150/80 p-5 rounded-2xl relative">
                  <div className="flex gap-3.5">
                    <img 
                      src={author.avatar} 
                      alt={author.name} 
                      className="w-10 h-10 rounded-full object-cover border border-neutral-200"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-grow min-w-0">
                      <div className="flex items-center justify-between gap-1.5 flex-wrap mb-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-sans text-xs font-bold text-neutral-900">
                            {author.name}
                          </span>
                          <span className="font-mono text-[10px] text-neutral-400">
                            @{author.username}
                          </span>
                        </div>
                        <span className="font-mono text-[10px] text-neutral-400">
                          {post.createdAt}
                        </span>
                      </div>

                      <p className="font-sans text-sm text-neutral-800 leading-relaxed whitespace-pre-wrap mb-3 select-text">
                        {post.content}
                      </p>

                      {/* Post Attached Media Image inside context */}
                      {post.image && !imageError && (
                        <div className="relative rounded-xl overflow-hidden mb-3 border border-neutral-200 aspect-[16/10] bg-neutral-100">
                          <img 
                            src={post.image} 
                            alt="Attached post artwork" 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      )}

                      {/* Optional Attached Broadcast Information banner inside context */}
                      {post.isOnline !== false && post.broadcastInfo && (
                        <div className="flex gap-2 items-start bg-green-50/50 border border-green-100/60 p-2.5 rounded-lg select-text text-left">
                          <span className="text-[10px]" title="Broadcast Info">📡</span>
                          <div className="leading-tight flex-1">
                            <span className="font-mono text-[8px] text-green-600 font-extrabold uppercase tracking-widest block mb-0.5">
                              Attached Broadcast Info
                            </span>
                            <span className="font-mono text-[10.5px] text-neutral-700 break-all leading-normal">
                              {post.broadcastInfo}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Tags list inside context */}
                      {post.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-3">
                          {post.tags.map((tg, i) => (
                            <span key={i} className="font-mono text-[9px] text-neutral-500 bg-neutral-150/40 px-2 py-0.5 rounded">
                              #{tg}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Section Separator & Header with Vertical connecting logic */}
                <div className="flex items-center gap-2 select-none border-b border-dashed border-neutral-150 pb-2">
                  <MessageCircle className="w-3.5 h-3.5 text-neutral-400" />
                  <span className="font-mono text-[9px] font-bold text-neutral-400 uppercase tracking-widest">
                    REPLIES & DISCUSSION ({post.comments.length})
                  </span>
                </div>

                {/* 2. Scrollable Thread of comments */}
                {post.comments.length > 0 ? (
                  <div className="relative flex flex-col gap-4 pl-3">
                    {/* Visual Vertical Path connector connector */}
                    <div className="absolute left-[13px] top-4 bottom-4 w-0.5 bg-neutral-100 pointer-events-none" />

                    {post.comments.map((comment, index) => (
                      <div 
                        key={comment.id} 
                        id={`comment-node-full-${comment.id}`} 
                        className="flex gap-3.5 items-start relative bg-white"
                      >
                        {/* Avatar Wrapper with index connection dots */}
                        <div className="relative z-10 flex-shrink-0">
                          <img 
                            src={comment.user.avatar} 
                            alt={comment.user.name} 
                            className="w-7.5 h-7.5 rounded-full object-cover border-2 border-white ring-1 ring-neutral-200"
                            referrerPolicy="no-referrer"
                          />
                        </div>

                        {/* Interactive comment bubble card */}
                        <div className="flex-grow bg-neutral-50 border border-neutral-150 px-4 py-3 rounded-2xl">
                          <div className="flex items-center justify-between mb-1 select-none">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-sans text-xs font-bold text-neutral-900 leading-none">
                                {comment.user.name}
                              </span>
                              <span className="font-mono text-[9px] text-neutral-400">
                                @{comment.user.username}
                              </span>
                            </div>
                            <span className="font-mono text-[9px] text-neutral-400">
                              {comment.createdAt}
                            </span>
                          </div>
                          
                          <p className="font-sans text-xs text-neutral-700 leading-relaxed whitespace-pre-wrap select-text">
                            {comment.content}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-10 px-4 text-center select-none bg-neutral-50/50 rounded-2xl border border-neutral-100/75">
                    <div className="w-10 h-10 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-400 mb-3">
                      💬
                    </div>
                    <p className="font-sans text-xs font-bold text-neutral-800">
                      Be the target first to reply on this broadcast
                    </p>
                    <p className="font-sans text-[11px] text-neutral-400 mt-0.5">
                      Type your response below to join the thread instantly.
                    </p>
                  </div>
                )}
              </div>

              {/* 3. Sticky Bottom Reply input box bar */}
              <div className="p-4 md:p-5 border-t border-neutral-150 bg-neutral-50/90 backdrop-blur-md flex items-center gap-3 select-none">
                <img 
                  src={currentUserImage} 
                  alt="My profile thumbnail" 
                  className="w-8.5 h-8.5 rounded-full object-cover border border-neutral-200/80"
                  referrerPolicy="no-referrer"
                />
                <form 
                  onSubmit={handleSubmitComment} 
                  id={`comment-form-full-${post.id}`} 
                  className="flex-grow flex items-center relative"
                >
                  <input 
                    type="text"
                    placeholder="Broadcast your response on thread..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="w-full bg-white text-xs text-neutral-900 border border-neutral-200 focus:border-neutral-400 focus:outline-none pl-4 pr-11 py-3 rounded-full font-sans shadow-sm focus:ring-1 focus:ring-neutral-200 transition-all font-medium placeholder-neutral-400"
                  />
                  <button 
                    type="submit"
                    disabled={!commentText.trim()}
                    className="absolute right-1.5 p-2 bg-neutral-900 hover:bg-black text-white hover:scale-105 disabled:opacity-20 disabled:hover:scale-100 disabled:bg-neutral-900 rounded-full cursor-pointer transition-all shadow-sm"
                    title="Send comment"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {showReactionMenu && (
        <div 
          className="fixed z-50 bg-white p-2 rounded-full shadow-lg border flex gap-2"
          style={{ top: Math.max(0, reactionMenuPos.y - 60), left: Math.max(0, reactionMenuPos.x - 80) }}
        >
          {['❤️', '😂', '😍', '🔥'].map(emoji => (
            <button 
              key={emoji} 
              className="text-xl hover:bg-neutral-100 p-1 rounded-full transition-all"
              onClick={() => {
                if(emoji === '❤️') onLike(post.id);
                setShowReactionMenu(false);
              }}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      {/* Send Photo to Partner Modal */}
      <AnimatePresence>
        {showShareModal && (
          <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border border-neutral-200 w-full max-w-sm rounded-2xl shadow-2xl p-5 overflow-hidden flex flex-col gap-4 text-left"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display font-medium text-sm text-neutral-900 flex items-center gap-1.5">
                    <Send className="w-3.5 h-3.5 text-black" />
                    Share Media with Partner
                  </h3>
                  <p className="font-sans text-[11px] text-neutral-405 text-neutral-400 mt-0.5">
                    Select a creator partner to DM this artwork directly.
                  </p>
                </div>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="p-1 px-2.5 text-xs rounded-lg hover:bg-neutral-100 text-neutral-400 hover:text-neutral-800 transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* Photo/Video Preview Thumbnail */}
              {(post.image || post.video) && (
                <div className="flex gap-2.5 bg-neutral-50 p-2 rounded-xl border border-neutral-150/40">
                  {post.video && (
                    <div className="w-12 h-12 rounded-lg bg-neutral-200 flex items-center justify-center text-xs">📹</div>
                  )}
                  {post.image && (
                    <img 
                      src={post.image} 
                      alt="Attachment thumbnail" 
                      className="w-12 h-12 rounded-lg object-cover border border-neutral-200 flex-shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  <div className="min-w-0 pr-1 flex flex-col justify-center leading-tight">
                    <span className="font-sans text-[10px] text-neutral-500 font-bold line-clamp-1">
                      By @{author.username}
                    </span>
                    <p className="font-sans text-[10px] text-neutral-400 line-clamp-2 mt-0.5 whitespace-pre-line leading-snug">
                      {post.content}
                    </p>
                  </div>
                </div>
              )}

              {/* Recipient SELECT GRID */}
              <div className="flex flex-col gap-1.5">
                <label className="font-mono text-[9px] uppercase tracking-widest text-neutral-400 font-bold pl-0.5">
                  Select Partner Recipient ({partnersList.length})
                </label>
                <div className="grid grid-cols-1 gap-1.5 max-h-36 overflow-y-auto pr-0.5">
                  {partnersList.map((p) => {
                    const isSelected = selectedRecipientId === p.id;
                    return (
                      <div
                        key={p.id}
                        onClick={() => setSelectedRecipientId(p.id)}
                        className={`p-2 rounded-xl border flex items-center gap-2.5 cursor-pointer transition-all ${
                          isSelected 
                            ? 'bg-black border-black text-white shadow-sm' 
                            : 'bg-white border-neutral-200 hover:bg-neutral-50 text-neutral-800 hover:border-neutral-350'
                        }`}
                      >
                        <img 
                          src={p.avatar} 
                          alt={p.name} 
                          className="w-6.5 h-6.5 rounded-full object-cover border border-neutral-200/55"
                          referrerPolicy="no-referrer"
                        />
                        <div className="min-w-0 leading-tight flex-1">
                          <p className={`font-sans text-[11px] font-bold truncate ${isSelected ? 'text-white' : 'text-neutral-900'}`}>
                            {p.name}
                          </p>
                          <p className={`font-mono text-[9px] truncate ${isSelected ? 'text-neutral-300' : 'text-neutral-400'}`}>
                            @{p.username}
                          </p>
                        </div>
                        {isSelected && <span className="text-[10px] pr-1.5">✓</span>}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Typed Message context input */}
              <div className="flex flex-col gap-1.5">
                <label className="font-mono text-[9px] uppercase tracking-widest text-neutral-400 font-bold pl-0.5">
                  Add context message
                </label>
                <input
                  type="text"
                  placeholder="Hey, look at this photo!"
                  value={shareMessage}
                  onChange={(e) => setShareMessage(e.target.value)}
                  className="w-full bg-neutral-50 focus:bg-white text-xs border border-neutral-200 focus:border-neutral-400 focus:outline-none p-2.5 rounded-xl font-sans text-neutral-900 transition-all font-medium"
                />
              </div>

              {/* Send Action Footer buttons */}
              <div className="flex justify-end gap-1.5 pt-2 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setShowShareModal(false)}
                  className="px-3.5 py-1.5 text-[11px] font-semibold text-neutral-600 hover:bg-neutral-50 rounded-xl border border-neutral-200 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!selectedRecipientId || !(post.image || post.video)) return;
                    if (onSharePhotoInDM) {
                      onSharePhotoInDM(selectedRecipientId, post.image || post.video!, shareMessage.trim() || "Sent this media from stream");
                      setShowShareModal(false);
                      setShareMessage('');
                    }
                  }}
                  disabled={!selectedRecipientId}
                  className="bg-black text-white hover:bg-neutral-800 disabled:opacity-30 disabled:hover:bg-black px-4 py-1.5 rounded-xl text-[11px] font-semibold select-none transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Send className="w-3 h-3" />
                  <span>Send</span>
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
