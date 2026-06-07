/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Post, Comment, User } from '../types';
import { Heart, MessageCircle, Repeat2, Bookmark, Send, Image as ImageIcon, Mail } from 'lucide-react';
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
  
  // State for Send Photo to Partner flow
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedRecipientId, setSelectedRecipientId] = useState('');
  const [shareMessage, setShareMessage] = useState('');

  // Set default recipient from matching developer partners
  const partnersList = Object.values(MOCK_USERS).filter(u => u.avatar !== currentUserImage);
  
  React.useEffect(() => {
    if (partnersList.length > 0 && !selectedRecipientId) {
      setSelectedRecipientId(partnersList[0].id);
    }
  }, [partnersList, selectedRecipientId]);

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
            <span className={`absolute bottom-0 right-0 w-3 h-3 border-2 border-white rounded-full ${
              author.isActive || author.activeStatus === 'active'
                ? 'bg-green-500 animate-pulse'
                : author.activeStatus === 'away'
                  ? 'bg-amber-400'
                  : 'bg-neutral-300'
            }`} title={author.isActive || author.activeStatus === 'active' ? "Online Now2" : author.activeStatus === 'away' ? "Away" : "Offline"}></span>
          </div>
        </div>

        {/* Content Details */}
        <div className="flex-grow min-w-0">
          {/* Header metadata */}
          <div className="flex items-center justify-between mb-1.5">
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
          </div>

          {/* Actual text body with interactive hashtags highlight */}
          <p className="font-sans text-sm md:text-base leading-relaxed text-neutral-800 whitespace-pre-line break-words mb-3.5">
            {post.content}
          </p>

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

          {/* Optional Media Image attachment */}
          {post.image && !imageError && (
            <div className="relative group overflow-hidden rounded-xl border border-neutral-100 mb-4 bg-neutral-50 max-h-96">
              <img 
                src={post.image} 
                alt="Post Media" 
                className="w-full h-full object-cover select-none transition-transform duration-300 group-hover:scale-[1.01]"
                onError={() => setImageError(true)}
                referrerPolicy="no-referrer"
              />
              {/* Send message to partner overlay */}
              <div className="absolute top-3.5 right-3.5 flex gap-2">
                <button
                  type="button"
                  id={`btn-share-photo-${post.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowShareModal(true);
                  }}
                  className="bg-black/85 hover:bg-black text-white text-[11px] font-sans font-semibold px-3 py-1.5 rounded-xl flex items-center gap-1.5 shadow-md border border-white/20 transition-all active:scale-95 cursor-pointer"
                  title="Send message to developer partner with this photo"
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

      {/* Slide-out comments block */}
      <AnimatePresence>
        {showComments && (
          <motion.div
            id={`comments-drawer-${post.id}`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden mt-4 pt-4 border-t border-neutral-100"
          >
            {/* Exisiting Comments list */}
            {post.comments.length > 0 ? (
              <div className="flex flex-col gap-3.5 mb-4 pl-4 border-l-2 border-neutral-100">
                {post.comments.map((comment) => (
                  <div key={comment.id} id={`comment-node-${comment.id}`} className="flex gap-2.5 items-start">
                    <img 
                      src={comment.user.avatar} 
                      alt={comment.user.name} 
                      className="w-7 h-7 rounded-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-grow bg-neutral-50 px-3 py-2 rounded-xl border border-neutral-100">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="font-sans text-xs font-bold text-neutral-900">
                          {comment.user.name}
                        </span>
                        <span className="font-mono text-[9px] text-neutral-400">
                          {comment.createdAt}
                        </span>
                      </div>
                      <p className="font-sans text-xs text-neutral-700 leading-relaxed whitespace-pre-wrap">
                        {comment.content}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center font-sans text-xs text-neutral-400 py-3 italic bg-neutral-50 rounded-xl mb-4">
                Be the first to reply on this thread
              </p>
            )}

            {/* Quick response submission input form widget */}
            <form onSubmit={handleSubmitComment} id={`comment-form-${post.id}`} className="flex gap-2 items-center pl-2">
              <img 
                src={currentUserImage} 
                alt="My profile thumbnail" 
                className="w-8 h-8 rounded-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="flex-grow relative flex items-center">
                <input 
                  type="text"
                  placeholder="Share your response..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="w-full bg-neutral-50 hover:bg-neutral-100 focus:bg-white text-xs text-neutral-900 border border-neutral-200 focus:border-neutral-400 focus:outline-none pl-3.5 pr-10 py-2.5 rounded-full font-sans transition-all"
                />
                <button 
                  type="submit"
                  disabled={!commentText.trim()}
                  className="absolute right-1.5 p-1.5 text-black hover:text-neutral-600 disabled:opacity-30 disabled:hover:text-black cursor-pointer transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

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

              {/* Photo Preview Thumbnail */}
              {post.image && (
                <div className="flex gap-2.5 bg-neutral-50 p-2 rounded-xl border border-neutral-150/40">
                  <img 
                    src={post.image} 
                    alt="Attachment thumbnail" 
                    className="w-12 h-12 rounded-lg object-cover border border-neutral-200 flex-shrink-0"
                    referrerPolicy="no-referrer"
                  />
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
                    if (!selectedRecipientId || !post.image) return;
                    if (onSharePhotoInDM) {
                      onSharePhotoInDM(selectedRecipientId, post.image, shareMessage.trim() || "Sent this photo from stream");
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
