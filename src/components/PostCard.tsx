/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Post, Comment, User } from '../types';
import { Heart, MessageCircle, Repeat2, Bookmark, Send, Image as ImageIcon, Mail, Globe, ArrowLeft, X, Maximize, Volume2, VolumeX, Share2, Tag, Languages, UserPlus, UserCheck, Music, Play, Tv, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MOCK_USERS } from '../data/mockData';

interface PostCardProps {
  key?: React.Key;
  post: Post;
  onLike: (postId: string) => void;
  onRepost: (postId: string) => void;
  onBookmark: (postId: string) => void;
  onHide?: (postId: string) => void;
  onAddComment: (postId: string, content: string, image?: string) => void;
  currentUser: User;
  onUpdatePost: (postId: string, content: string) => void;
  currentUserImage: string;
  onViewProfile?: (userId: string) => void;
  onStartMessage?: (userId: string) => void;
  onSharePhotoInDM?: (recipientId: string, imageUrl: string, messageText: string) => void;
  isBookmarkedView?: boolean;
  onShare?: (post: Post) => void;
  onAddBookmarkTag?: (postId: string, tag: string) => void;
  followingIds?: string[];
  onToggleFollow?: (userId: string) => void;
  onWatch?: (post: Post) => void;
  onBoostPost?: (postId: string) => void;
}

export default function PostCard({
  post,
  onLike,
  onRepost,
  onBookmark,
  onHide,
  onAddComment,
  currentUser,
  onUpdatePost,
  currentUserImage,
  onViewProfile,
  onStartMessage,
  onSharePhotoInDM,
  isBookmarkedView,
  onShare,
  onAddBookmarkTag,
  followingIds = [],
  onToggleFollow,
  onWatch,
  onBoostPost
}: PostCardProps) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commentImage, setCommentImage] = useState<string | null>(null);
  const commentFileRef = useRef<HTMLInputElement>(null);

  const handleCommentFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setCommentImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  const [imageError, setImageError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [videoProgress, setVideoProgress] = useState(0);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [post.video]);
  const [showReactionMenu, setShowReactionMenu] = useState(false);
  const [reactionMenuPos, setReactionMenuPos] = useState({ x: 0, y: 0 });
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(post.content);
  const [zoomedMedia, setZoomedMedia] = useState<{ url: string; type: 'image' | 'video' } | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');
  
  const shouldTruncate = post.content.length > 150 && (post.image || post.video);
  const displayContent = isExpanded ? post.content : (shouldTruncate ? post.content.substring(0, 150) + '...' : post.content);
  // State for Send Photo to Partner flow
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedRecipientId, setSelectedRecipientId] = useState('');
  const [shareMessage, setShareMessage] = useState('');

  // Translation states
  const [translatedText, setTranslatedText] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [targetLang, setTargetLang] = useState(() => {
    return localStorage.getItem('bythex_language_preference') || 'English';
  });
  const [showLangMenu, setShowLangMenu] = useState(false);

  const handleTranslate = async (lang: string) => {
    setShowLangMenu(false);
    setTargetLang(lang);
    setIsTranslating(true);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: post.content, targetLanguage: lang })
      });
      const data = await res.json();
      if (data.translatedText) {
        setTranslatedText(data.translatedText);
      }
    } catch (err) {
      console.error('Translation error:', err);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleUpdate = () => {
    onUpdatePost(post.id, editedContent);
    setIsEditing(false);
  };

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
    if (!commentText.trim() && !commentImage) return;
    onAddComment(post.id, commentText.trim(), commentImage || undefined);
    setCommentText('');
    setCommentImage(null);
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
            <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white ring-1 ring-emerald-600/20 shadow-sm" title="Active now" />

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
              <span className="text-neutral-300 text-[10px]">•</span>
              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/60">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Active now
              </span>
              {onToggleFollow && author.id !== currentUser.id && (
                <button
                  id={`btn-quick-follow-${author.id}-${post.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFollow(author.id);
                  }}
                  className={`ml-1 flex items-center gap-1 font-sans text-[10px] font-bold px-2 py-0.5 rounded-full transition-all cursor-pointer ${
                    followingIds?.includes(author.id)
                      ? 'bg-neutral-200 text-neutral-800 hover:bg-neutral-300'
                      : 'bg-black text-white hover:bg-neutral-800'
                  }`}
                  title={followingIds?.includes(author.id) ? `Following @${author.username}` : `Follow @${author.username}`}
                >
                  {followingIds?.includes(author.id) ? (
                    <>
                      <UserCheck className="w-3 h-3 text-emerald-600" />
                      <span>Following</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3 h-3" />
                      <span>Follow</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {onHide && (
              <button
                onClick={() => onHide(post.id)}
                className="text-[10px] font-mono text-neutral-400 hover:text-red-600 hover:underline cursor-pointer"
              >
                Hide
              </button>
            )}
            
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
          {isEditing ? (
            <div className="mb-3.5">
              <textarea
                value={editedContent}
                onChange={(e) => setEditedContent(e.target.value)}
                className="w-full p-2 text-sm border rounded-lg resize-none"
                rows={3}
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={handleUpdate}
                  className="px-3 py-1 text-xs bg-black text-white rounded-md cursor-pointer"
                >
                  Save
                </button>
                <button
                  onClick={() => {
                    setEditedContent(post.content);
                    setIsEditing(false);
                  }}
                  className="px-3 py-1 text-xs bg-neutral-100 rounded-md cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div>
              <p className="font-sans text-sm md:text-base leading-relaxed text-neutral-800 whitespace-pre-line break-words mb-2">
                {translatedText !== null ? translatedText : displayContent}
                {shouldTruncate && !isExpanded && !translatedText && (
                  <button
                    onClick={() => setIsExpanded(true)}
                    className="text-blue-600 hover:underline ml-1 font-semibold"
                  >
                    See more
                  </button>
                )}
              </p>

              {/* Translation controls */}
              <div className="flex items-center gap-2 mb-3">
                <div className="relative inline-block">
                  <button
                    type="button"
                    onClick={() => setShowLangMenu(!showLangMenu)}
                    disabled={isTranslating}
                    className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 font-mono text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer border border-purple-200"
                    title="Translate post using Gemini API"
                  >
                    <Languages className="w-3.5 h-3.5 text-purple-600" />
                    <span>{isTranslating ? 'Translating...' : translatedText ? `Translated (${targetLang})` : 'Translate'}</span>
                  </button>

                  {showLangMenu && (
                    <div className="absolute left-0 mt-1 w-40 bg-white border border-purple-200 rounded-xl shadow-lg z-20 py-1 font-sans text-xs">
                      <div className="px-3 py-1 font-mono text-[10px] text-purple-500 uppercase tracking-wider border-b border-purple-50">Target Language</div>
                      {['English', 'Spanish', 'French', 'German', 'Swahili', 'Japanese', 'Mandarin', 'Arabic', 'Portuguese'].map((lang) => (
                        <button
                          key={lang}
                          onClick={() => handleTranslate(lang)}
                          className="w-full text-left px-3 py-1.5 hover:bg-purple-50 text-purple-950 transition-colors cursor-pointer flex items-center justify-between"
                        >
                          <span>{lang}</span>
                          {targetLang === lang && translatedText && <span className="text-purple-600 font-bold">✓</span>}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {translatedText && (
                  <button
                    type="button"
                    onClick={() => setTranslatedText(null)}
                    className="text-neutral-500 hover:text-neutral-900 font-mono text-[11px] underline cursor-pointer"
                  >
                    Show original
                  </button>
                )}
              </div>
            </div>
          )}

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
              {post.tags.map((tag, idx) => {
                const colors = [
                  'bg-purple-100 hover:bg-purple-200 text-purple-800 border-purple-200',
                  'bg-fuchsia-100 hover:bg-fuchsia-200 text-fuchsia-800 border-fuchsia-200',
                  'bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border-emerald-200',
                  'bg-amber-100 hover:bg-amber-200 text-amber-800 border-amber-200',
                  'bg-sky-100 hover:bg-sky-200 text-sky-800 border-sky-200',
                  'bg-rose-100 hover:bg-rose-200 text-rose-800 border-rose-200'
                ];
                const colorClass = colors[idx % colors.length];
                return (
                  <span 
                    key={tag}
                    className={`font-mono text-[10px] px-2.5 py-0.5 rounded-full font-semibold border transition-colors shadow-2xs ${colorClass}`}
                  >
                    #{tag}
                  </span>
                );
              })}
            </div>
          )}

          {/* Optional Synced Music Track Badge */}
          {post.music && (
            <div className="mb-3.5 flex items-center gap-2.5 bg-gradient-to-r from-purple-50 via-pink-50 to-purple-50 border border-purple-200/70 p-2.5 rounded-xl text-xs font-medium text-purple-900 shadow-2xs">
              <div className="w-7 h-7 rounded-lg bg-purple-600 text-white flex items-center justify-center shadow-2xs flex-shrink-0">
                <Music className="w-3.5 h-3.5 animate-pulse" />
              </div>
              <div className="flex flex-col flex-1 min-w-0">
                <span className="font-display font-bold tracking-tight truncate">🎵 {post.music}</span>
                <span className="font-mono text-[10px] text-purple-600">Synced Audio & Beat Track</span>
              </div>
            </div>
          )}

          {/* Optional Media Image/Video attachment */}
          {(post.image || post.video) && (
            <div className="flex flex-col gap-2">
              {post.video && (
                <div 
                  className="relative group overflow-hidden rounded-xl bg-neutral-900 max-h-96 cursor-pointer shadow-sm" 
                  onDoubleClick={handleDoubleClick} 
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onWatch) {
                      onWatch(post);
                    } else {
                      setZoomedMedia({ url: post.video!, type: 'video' });
                    }
                  }}
                >
                  <div className="absolute inset-0 bg-black/30 hover:bg-black/10 transition-colors flex items-center justify-center z-10">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onWatch) {
                          onWatch(post);
                        } else {
                          setZoomedMedia({ url: post.video!, type: 'video' });
                        }
                      }}
                      className="px-4 py-2.5 rounded-2xl bg-black/80 backdrop-blur-md text-white font-display font-bold text-xs flex items-center gap-2 shadow-2xl hover:scale-105 transition-transform cursor-pointer border border-white/20"
                    >
                      <Tv className="w-4 h-4 text-white" />
                      <span>Watch Video</span>
                    </button>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      videoRef.current?.requestFullscreen();
                    }}
                    className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-full hover:bg-black/70 transition-all z-20 opacity-0 group-hover:opacity-100"
                    title="Fullscreen"
                  >
                    <Maximize className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (videoRef.current) {
                        videoRef.current.muted = !videoRef.current.muted;
                        setIsMuted(videoRef.current.muted);
                      }
                    }}
                    className="absolute top-2 left-2 p-1.5 bg-black/50 text-white rounded-full hover:bg-black/70 transition-all z-20 opacity-0 group-hover:opacity-100"
                    title={isMuted ? "Unmute" : "Mute"}
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                  <video 
                    ref={videoRef} 
                    src={post.video} 
                    className="w-full h-full object-cover select-none pointer-events-none" 
                    muted={isMuted} 
                    loop 
                    playsInline 
                    onTimeUpdate={() => {
                      if (videoRef.current) {
                        const current = videoRef.current.currentTime;
                        const duration = videoRef.current.duration;
                        if (duration > 0) {
                          setVideoProgress((current / duration) * 100);
                        }
                      }
                    }}
                  />
                  {/* Subtle, animated progress bar tracking playback duration */}
                  <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-black/40 backdrop-blur-sm z-20 overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 transition-all duration-150 ease-out shadow-sm"
                      style={{ width: `${videoProgress}%` }}
                    />
                  </div>
                </div>
              )}
              {post.image && (!imageError) && (
                <div className="relative group overflow-hidden rounded-2xl bg-neutral-100 h-[420px] sm:h-[480px] w-full" onDoubleClick={handleDoubleClick} onClick={() => setZoomedMedia({ url: post.image!, type: 'image' })}>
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

            {/* Boost Post Action ($5) */}
            {onBoostPost && (
              <button
                id={`btn-boost-${post.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onBoostPost(post.id);
                }}
                className={`flex items-center gap-1.5 text-xs transition-colors py-1 px-2.5 rounded-lg border cursor-pointer ${
                  post.isBoosted 
                    ? 'bg-amber-500 text-black border-amber-500 font-bold shadow-sm' 
                    : 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800 hover:bg-amber-100'
                }`}
                title="Boost post for $5.00 to go viral with 50K+ reach"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span className="font-mono text-[11px] font-bold">{post.isBoosted ? '🔥 Viral Boosted' : 'Boost ($5)'}</span>
              </button>
            )}

            {/* Share Action for Bookmarked posts / Bookmarks view */}
            {(isBookmarkedView || post.isBookmarked) && (
              <button
                id={`btn-share-bookmark-${post.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  const permalink = `${window.location.origin}/#post-${post.id}`;
                  navigator.clipboard.writeText(permalink);
                  if (onShare) {
                    onShare(post);
                  }
                }}
                className="flex items-center gap-1.5 text-xs hover:text-green-600 transition-colors py-1 cursor-pointer group"
                title="Copy post permalink"
              >
                <div className="p-1.5 rounded-lg group-hover:bg-green-50 transition-colors">
                  <Share2 className="w-4 h-4 text-neutral-500 group-hover:text-green-600" />
                </div>
              </button>
            )}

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

          {/* Bookmarked Collections / Add Tag Section */}
          {(isBookmarkedView || post.isBookmarked) && (
            <div className="mt-2.5 pt-2 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {post.bookmarkTags && post.bookmarkTags.map((btag, idx) => (
                  <span key={idx} className="font-mono text-[10px] bg-blue-50 text-blue-700 border border-blue-200/60 px-2 py-0.5 rounded-md font-semibold flex items-center gap-1">
                    <Tag className="w-2.5 h-2.5" />
                    {btag}
                  </span>
                ))}
              </div>

              {!isAddingTag ? (
                <button
                  type="button"
                  onClick={() => setIsAddingTag(true)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-sans text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Tag className="w-3.5 h-3.5 text-neutral-500" />
                  <span>+ Add Tag</span>
                </button>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (newTagInput.trim() && onAddBookmarkTag) {
                      onAddBookmarkTag(post.id, newTagInput.trim());
                      setNewTagInput('');
                      setIsAddingTag(false);
                    }
                  }}
                  className="flex items-center gap-1.5"
                >
                  <input
                    type="text"
                    placeholder="Collection name..."
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    className="bg-neutral-50 border border-neutral-200 text-xs px-2.5 py-1 rounded-lg focus:outline-none focus:border-black font-sans w-32"
                    autoFocus
                  />
                  <button
                    type="submit"
                    disabled={!newTagInput.trim()}
                    className="px-2.5 py-1 bg-black text-white text-xs font-semibold rounded-lg hover:bg-neutral-800 disabled:opacity-30 cursor-pointer"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingTag(false);
                      setNewTagInput('');
                    }}
                    className="px-2 py-1 text-neutral-400 hover:text-neutral-700 text-xs"
                  >
                    Cancel
                  </button>
                </form>
              )}
            </div>
          )}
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
                          {comment.image && (
                            <div className="mt-2.5 rounded-xl overflow-hidden bg-neutral-100 max-h-60 border border-neutral-200">
                              <img src={comment.image} alt="Comment attachment" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            </div>
                          )}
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
              <div className="p-4 md:p-5 border-t border-neutral-150 bg-neutral-50/90 backdrop-blur-md flex flex-col gap-2.5 select-none">
                {commentImage && (
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200 shadow-sm self-start">
                    <img src={commentImage} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setCommentImage(null)}
                      className="absolute top-1 right-1 p-1 bg-black/70 hover:bg-black text-white rounded-full transition-colors cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
                <input 
                  type="file" 
                  ref={commentFileRef} 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handleCommentFileChange} 
                />
                <div className="flex items-center gap-3 w-full">
                  <img 
                    src={currentUserImage} 
                    alt="My profile thumbnail" 
                    className="w-8.5 h-8.5 rounded-full object-cover border border-neutral-200/80 flex-shrink-0"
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
                      className="w-full bg-white text-xs text-neutral-900 border border-neutral-200 focus:border-neutral-400 focus:outline-none pl-4 pr-20 py-3 rounded-full font-sans shadow-sm focus:ring-1 focus:ring-neutral-200 transition-all font-medium placeholder-neutral-400"
                    />
                    <button
                      type="button"
                      onClick={() => commentFileRef.current?.click()}
                      className="absolute right-12 p-2 text-neutral-400 hover:text-neutral-700 transition-colors cursor-pointer"
                      title="Attach photo to comment"
                    >
                      <ImageIcon className="w-4 h-4" />
                    </button>
                    <button 
                      type="submit"
                      disabled={!commentText.trim() && !commentImage}
                      className="absolute right-1.5 p-2 bg-neutral-900 hover:bg-black text-white hover:scale-105 disabled:opacity-20 disabled:hover:scale-100 disabled:bg-neutral-900 rounded-full cursor-pointer transition-all shadow-sm"
                      title="Send comment"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>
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
      {/* Zoomed Media Overlay */}
      <AnimatePresence>
        {zoomedMedia && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            onClick={() => setZoomedMedia(null)}
          >
            <button 
              className="absolute top-5 right-5 text-white/70 hover:text-white p-2"
              onClick={() => setZoomedMedia(null)}
            >
              <X className="w-8 h-8" />
            </button>
            <div className="max-w-4xl max-h-[90vh] overflow-hidden" onClick={e => e.stopPropagation()}>
              {zoomedMedia.type === 'image' ? (
                <img src={zoomedMedia.url} alt="Zoomed" className="max-w-full max-h-full object-contain" referrerPolicy="no-referrer" />
              ) : (
                <video src={zoomedMedia.url} className="max-w-full max-h-full" controls autoPlay />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
