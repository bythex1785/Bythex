import React, { useState, useRef } from 'react';
import { Post, Story, User } from '../types';
import { X, Heart, MessageSquare, Share2, Volume2, VolumeX, ChevronLeft, ChevronRight, Play, Sparkles, Maximize, Minimize, Repeat, User as UserIcon, Tv } from 'lucide-react';

interface WatchModalProps {
  posts: Post[];
  currentUser: User;
  onClose: () => void;
  onLike: (postId: string) => void;
  onRepost?: (postId: string) => void;
  onAddComment: (postId: string, content: string) => void;
  onViewProfile?: (userId: string) => void;
  triggerToast?: (message: string, type?: 'success' | 'heart' | 'alert' | 'info') => void;
  initialPostId?: string;
}

export const WatchModal: React.FC<WatchModalProps> = ({
  posts,
  currentUser,
  onClose,
  onLike,
  onRepost,
  onAddComment,
  onViewProfile,
  triggerToast,
  initialPostId
}) => {
  // Filter out live broadcasts and only keep posted videos
  const videoPosts = React.useMemo(() => {
    const matched = posts.filter(p => p.video && !p.broadcastInfo);
    if (matched.length > 0) return matched;
    return [
      {
        id: 'posted_video_default_2',
        user: { id: 'u_post2', name: 'Ethan Flux', username: 'ethan_flux', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200', isVerified: true, followersCount: 8900, followingCount: 300 },
        content: '🎬 Posted Video: High-speed mechanical keyboard typing review and sound test.',
        video: 'https://assets.mixkit.co/videos/preview/mixkit-hands-typing-on-a-laptop-keyboard-42861-large.mp4',
        createdAt: '3h ago',
        likesCount: 430,
        repostsCount: 54,
        repliesCount: 31,
        tags: ['#Tech', '#Review', '#Hardware'],
        comments: [],
        timestamp: Date.now() - 7200000
      }
    ];
  }, [posts]);

  const [currentIndex, setCurrentIndex] = useState(() => {
    if (initialPostId) {
      const idx = videoPosts.findIndex(p => p.id === initialPostId);
      return idx >= 0 ? idx : 0;
    }
    return 0;
  });
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [participantCount, setParticipantCount] = useState(148);
  const [isJoined, setIsJoined] = useState(false);
  const [isHeartPopping, setIsHeartPopping] = useState(false);

  const [flyingGifts, setFlyingGifts] = useState<{ id: string; gift: string; emoji: string; sender: string; price: number }[]>([]);
  const [showGiftModal, setShowGiftModal] = useState(false);
  const commentInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const touchStartY = useRef<number>(0);
  const [wheelCooldown, setWheelCooldown] = useState(false);

  const currentPost = videoPosts[currentIndex] || videoPosts[0];

  const handleNext = () => {
    if (currentIndex < videoPosts.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setCurrentIndex(0); // loop
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleLikeWithAnimation = (postId: string) => {
    setIsHeartPopping(true);
    setTimeout(() => setIsHeartPopping(false), 400);
    onLike(postId);
  };

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard?.writeText(url);
    if (triggerToast) {
      triggerToast('Video permalink copied to clipboard! 🔗', 'success');
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndY = e.changedTouches[0].clientY;
    const diff = touchStartY.current - touchEndY;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (wheelCooldown) return;
    if (e.deltaY > 25) {
      handleNext();
      setWheelCooldown(true);
      setTimeout(() => setWheelCooldown(false), 400);
    } else if (e.deltaY < -25) {
      handlePrev();
      setWheelCooldown(true);
      setTimeout(() => setWheelCooldown(false), 400);
    }
  };

  // Keyboard navigation and shortcuts (Like 'L', Comment 'C', Share 'S', Mute 'M', Next/Prev)
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input/textarea
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        if (e.key === 'Escape') {
          (e.target as HTMLElement)?.blur();
        }
        return;
      }

      if (e.key === 'ArrowDown' || e.key === 'j' || e.key === 'J') {
        handleNext();
      } else if (e.key === 'ArrowUp' || e.key === 'k' || e.key === 'K') {
        handlePrev();
      } else if (e.key === 'l' || e.key === 'L') {
        if (currentPost) handleLikeWithAnimation(currentPost.id);
      } else if (e.key === 's' || e.key === 'S') {
        handleShare();
      } else if (e.key === 'm' || e.key === 'M') {
        setIsMuted(prev => !prev);
      } else if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        commentInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, currentPost, videoPosts]);

  // Automatically play the video when user swipes or navigates to it
  React.useEffect(() => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {
        // Handle autoplay policy restriction gracefully
      });
    }
  }, [currentIndex]);

  const POPULAR_GIFTS = [
    { name: 'Flowers', price: 1, emoji: '🌸', color: 'bg-pink-100 text-pink-700 border-pink-200' },
    { name: 'Love Heart', price: 5, emoji: '❤️', color: 'bg-rose-100 text-rose-700 border-rose-200' },
    { name: 'Lucky Cat', price: 10, emoji: '🐈', color: 'bg-amber-100 text-amber-800 border-amber-200' },
    { name: 'Coffee & Snack', price: 15, emoji: '☕', color: 'bg-orange-100 text-orange-800 border-orange-200' },
    { name: 'Golden Rose', price: 25, emoji: '🌹', color: 'bg-red-100 text-red-700 border-red-200' },
    { name: 'Diamond Crown', price: 50, emoji: '👑', color: 'bg-purple-100 text-purple-800 border-purple-200' },
    { name: 'Rocket Boost', price: 100, emoji: '🚀', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  ];



  const handleJoinLive = () => {
    if (!isJoined) {
      setParticipantCount(prev => prev + 1);
      setIsJoined(true);
    }
    if (triggerToast) {
      triggerToast('Joined live stream successfully!', 'success');
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !currentPost) return;
    onAddComment(currentPost.id, commentText.trim());
    setCommentText('');
  };

  const handleSendGift = (giftName: string, priceSh: number, emoji: string) => {
    if (!currentPost) return;
    onAddComment(currentPost.id, `sent ${emoji} ${giftName} for $${priceSh}.00 USD to host! 🎁`);
    
    const newGift = {
      id: `fg_${Date.now()}_${Math.random()}`,
      gift: giftName,
      emoji,
      sender: currentUser.name,
      price: priceSh,
    };
    
    setFlyingGifts(prev => [...prev.slice(-3), newGift]);
    if (triggerToast) {
      triggerToast(`Successfully sent ${emoji} ${giftName} ($${priceSh}.00) tip!`, 'success');
    }
    setShowGiftModal(false);

    setTimeout(() => {
      setFlyingGifts(prev => prev.filter(g => g.id !== newGift.id));
    }, 4000);
  };

  if (!videoPosts.length) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center relative flex flex-col items-center gap-4">
          <button onClick={onClose} className="absolute top-4 right-4 p-2 text-neutral-500 hover:text-black">
            <X className="w-6 h-6" />
          </button>
          <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-400">
            <Play className="w-8 h-8" />
          </div>
          <h2 className="font-display font-bold text-xl text-neutral-900">No Videos Found</h2>
          <p className="font-sans text-sm text-neutral-600">
            There are currently no video posts shared by creators on the timeline. Post a video or check back soon!
          </p>
          <button
            onClick={onClose}
            className="mt-2 bg-black text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-neutral-800 transition-colors"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="watch-modal-container" className={`fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-xl transition-transform duration-300 ${isHeartPopping ? 'scale-105' : 'scale-100'}`}>
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-6 right-6 z-20 text-white bg-white/10 hover:bg-white/20 p-3 rounded-full backdrop-blur-md transition-colors cursor-pointer"
      >
        <X className="w-6 h-6" />
      </button>

      {/* Horizontal Navigation arrows on sides */}
      <div className="absolute left-6 top-1/2 -translate-y-1/2 z-20">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="p-3 rounded-full bg-white/15 hover:bg-white/30 text-white disabled:opacity-30 transition-all cursor-pointer backdrop-blur-md shadow-2xl"
          title="Previous Video"
        >
          <ChevronLeft className="w-7 h-7" />
        </button>
      </div>
      <div className="absolute right-6 top-1/2 -translate-y-1/2 z-20">
        <button
          onClick={handleNext}
          disabled={currentIndex === videoPosts.length - 1}
          className="p-3 rounded-full bg-white/15 hover:bg-white/30 text-white disabled:opacity-30 transition-all cursor-pointer backdrop-blur-md shadow-2xl"
          title="Next Video"
        >
          <ChevronRight className="w-7 h-7" />
        </button>
      </div>

      <div 
        className="relative w-full h-full bg-neutral-950 rounded-none overflow-hidden shadow-none flex flex-col md:flex-row border-0 touch-pan-x"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onWheel={handleWheel}
      >
        {/* Left: Video Player */}
        <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden">
          {currentPost?.video && (
            <video
              ref={videoRef}
              src={currentPost.video}
              className="w-full h-full object-contain"
              autoPlay
              loop
              playsInline
              muted={isMuted}
            />
          )}

          {/* Swipe indicator badge & TV mode */}
          <div className="absolute bottom-6 right-6 z-10 flex flex-col items-end gap-2 pointer-events-none">
            <div className="bg-black/70 backdrop-blur-md text-white/90 px-3.5 py-2 rounded-xl text-[11px] font-mono flex items-center gap-2 shadow-lg border border-white/10">
              <Tv className="w-4 h-4 text-indigo-400" />
              <span>👉 Swipe left/right or use arrows to watch other videos horizontally</span>
            </div>
          </div>

          {/* Floating On-Video Horizontal Navigation Buttons */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="bg-black/70 hover:bg-black/90 disabled:opacity-40 text-white px-4 py-2.5 rounded-2xl backdrop-blur-md font-display font-bold text-xs flex items-center gap-2 shadow-2xl transition-all cursor-pointer border border-white/20 active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
            <button
              onClick={handleNext}
              disabled={currentIndex === videoPosts.length - 1}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white px-5 py-2.5 rounded-2xl backdrop-blur-md font-display font-bold text-xs flex items-center gap-2 shadow-2xl transition-all cursor-pointer border border-white/20 active:scale-95"
            >
              <Tv className="w-4 h-4 text-white" />
              <span>{currentIndex === videoPosts.length - 1 ? 'Restart' : 'Watch Next'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Horizontal Scrolling Video Strip */}
          <div className="absolute bottom-20 left-6 right-6 z-20 hidden md:flex items-center gap-2.5 overflow-x-auto py-2 scrollbar-none pointer-events-auto bg-black/50 backdrop-blur-md px-3.5 rounded-2xl border border-white/15">
            <div className="flex items-center gap-1.5 text-white/80 font-mono text-xs pr-2 border-r border-white/20 flex-shrink-0">
              <Tv className="w-4 h-4 text-indigo-400" />
              <span>TV Queue:</span>
            </div>
            {videoPosts.map((p, idx) => (
              <button
                key={p.id}
                onClick={() => setCurrentIndex(idx)}
                className={`flex items-center gap-2 p-1.5 rounded-xl transition-all cursor-pointer flex-shrink-0 ${
                  currentIndex === idx ? 'bg-indigo-600 text-white ring-2 ring-white shadow-lg' : 'bg-white/10 text-white/70 hover:bg-white/20 hover:text-white'
                }`}
              >
                <div className="w-10 h-10 rounded-lg bg-neutral-800 relative overflow-hidden flex-shrink-0">
                  <video src={p.video} className="w-full h-full object-cover pointer-events-none" muted />
                  <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                    <Tv className="w-3 h-3 text-white" />
                  </div>
                </div>
                <div className="text-left max-w-[110px] pr-2">
                  <p className="font-display font-bold text-[11px] truncate">{p.user.name}</p>
                  <p className="font-mono text-[9px] opacity-75 truncate">{p.content.substring(0, 18)}...</p>
                </div>
              </button>
            ))}
          </div>




          <div className="absolute bottom-6 left-6 z-10 flex items-center gap-2">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="bg-black/60 backdrop-blur-md text-white p-2.5 rounded-full hover:bg-black/80 transition-colors cursor-pointer shadow-lg"
              title={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
            <button
              onClick={() => {
                if (videoRef.current) {
                  if (!document.fullscreenElement) {
                    videoRef.current.requestFullscreen?.();
                    setIsFullscreen(true);
                  } else {
                    document.exitFullscreen?.();
                    setIsFullscreen(false);
                  }
                }
              }}
              className="bg-black/60 backdrop-blur-md text-white p-2.5 rounded-full hover:bg-black/80 transition-colors cursor-pointer shadow-lg"
              title="Toggle Fullscreen"
            >
              {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
            </button>
          </div>

          {/* Video Index Badge & Top Mute Button */}
          <div className="absolute top-6 left-6 right-6 z-10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="bg-black/60 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-mono">
                {currentIndex + 1} / {videoPosts.length}
              </span>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase bg-neutral-800 text-neutral-200">
                🎬 Posted Video
              </span>
            </div>
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="bg-black/60 backdrop-blur-md text-white px-3.5 py-1.5 rounded-full hover:bg-black/80 transition-colors cursor-pointer shadow-lg flex items-center gap-1.5 font-display text-xs font-bold"
              title={isMuted ? "Unmute Audio" : "Mute Audio"}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
              <span>{isMuted ? 'Muted' : 'Sound On'}</span>
            </button>
          </div>

          {/* Right-Side Horizontal Action Toolbar (Profile, Like, Comments, Repost, Share) */}
          <div className="absolute right-6 top-20 z-20 flex flex-row items-center gap-2 bg-black/75 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/20 shadow-2xl">
            {/* 1. Profile */}
            <button
              type="button"
              onClick={() => {
                if (onViewProfile && currentPost?.user) {
                  onViewProfile(currentPost.user.id);
                  onClose();
                }
              }}
              className="flex items-center gap-1.5 p-1 hover:bg-white/20 rounded-xl transition-all cursor-pointer text-white"
              title={`View @${currentPost?.user.username}'s profile`}
            >
              <img src={currentPost?.user.avatar} alt="" className="w-6 h-6 rounded-full object-cover border border-white/30" />
              <span className="font-display text-xs font-bold hidden sm:inline">{currentPost?.user.name}</span>
            </button>

            <div className="w-[1px] h-4 bg-white/30" />

            {/* 2. Like */}
            <button
              type="button"
              onClick={() => currentPost && handleLikeWithAnimation(currentPost.id)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-xl font-mono text-xs font-bold transition-all cursor-pointer ${
                currentPost?.isLiked ? 'bg-pink-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
              title="Like video"
            >
              <Heart className={`w-3.5 h-3.5 ${currentPost?.isLiked ? 'fill-current' : ''}`} />
              <span>{currentPost?.likesCount || 0}</span>
            </button>

            {/* 3. Comments */}
            <button
              type="button"
              onClick={() => commentInputRef.current?.focus()}
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl font-mono text-xs font-bold bg-white/10 text-white hover:bg-white/20 transition-all cursor-pointer"
              title="View & Add Comments"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{currentPost?.comments?.length || currentPost?.repliesCount || 0}</span>
            </button>

            {/* 4. Repost */}
            <button
              type="button"
              onClick={() => {
                if (onRepost && currentPost) {
                  onRepost(currentPost.id);
                  if (triggerToast) triggerToast('Reposted video to your stream! 🔁', 'success');
                }
              }}
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl font-mono text-xs font-bold bg-white/10 text-white hover:bg-white/20 transition-all cursor-pointer"
              title="Repost video"
            >
              <Repeat className="w-3.5 h-3.5" />
              <span>{currentPost?.repostsCount || 0}</span>
            </button>

            {/* 5. Share */}
            <button
              type="button"
              onClick={handleShare}
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl font-mono text-xs font-bold bg-white/10 text-white hover:bg-white/20 transition-all cursor-pointer"
              title="Share video permalink"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Share</span>
            </button>
          </div>
        </div>

        {/* Right: Post Info & Comments */}
        <div className="w-full md:w-96 bg-white flex flex-col border-l border-neutral-200">
          {/* Creator Header */}
          <div className="p-4 border-b border-neutral-200 flex items-center justify-between">
            <div
              className="flex items-center gap-3 cursor-pointer group"
              onClick={() => {
                if (onViewProfile && currentPost?.user) {
                  onViewProfile(currentPost.user.id);
                  onClose();
                }
              }}
            >
              <img
                src={currentPost?.user.avatar}
                alt={currentPost?.user.name}
                className="w-10 h-10 rounded-full object-cover border border-neutral-200"
              />
              <div>
                <h4 className="font-display font-bold text-sm text-neutral-900 group-hover:underline flex items-center gap-1">
                  {currentPost?.user.name}
                  {currentPost?.user.isVerified && <span className="text-blue-500 text-xs">✓</span>}
                </h4>
                <p className="font-mono text-xs text-neutral-400">@{currentPost?.user.username}</p>
              </div>
            </div>
          </div>

          {/* Caption & Tags */}
          <div className="p-4 border-b border-neutral-100 overflow-y-auto max-h-36">
            <p className="font-sans text-sm text-neutral-800 leading-relaxed whitespace-pre-line">
              {currentPost?.content}
            </p>
            {currentPost?.tags && currentPost.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {currentPost.tags.map(tag => (
                  <span key={tag} className="text-xs font-mono text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded-md">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Comments List */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-neutral-50/50">
            <h5 className="font-display font-semibold text-xs text-neutral-400 uppercase tracking-wider">Comments</h5>
            {currentPost?.comments && currentPost.comments.length > 0 ? (
              currentPost.comments.map(comment => (
                <div key={comment.id} className="flex items-start gap-2.5 bg-white p-3 rounded-xl border border-neutral-200/60 shadow-xs">
                  <img src={comment.user.avatar} alt={comment.user.name} className="w-7 h-7 rounded-full object-cover flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-display font-bold text-xs text-neutral-900 truncate">{comment.user.name}</span>
                      <span className="font-mono text-[10px] text-neutral-400">{comment.createdAt}</span>
                    </div>
                    <p className="font-sans text-xs text-neutral-700 mt-0.5">{comment.content}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs font-sans text-neutral-400 text-center py-6">No comments yet. Be the first to comment!</p>
            )}
          </div>

          {/* Action Bar (Like & Comment input) */}
          <div className="p-4 border-t border-neutral-200 bg-white flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <button
                onClick={() => currentPost && handleLikeWithAnimation(currentPost.id)}
                className={`flex items-center gap-1.5 font-mono text-xs font-medium px-3 py-1.5 rounded-lg border transition-all transform active:scale-95 ${
                  currentPost?.isLiked ? 'bg-pink-50 border-pink-200 text-pink-600' : 'bg-white border-neutral-200 text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                <Heart className={`w-4 h-4 ${currentPost?.isLiked ? 'fill-current text-pink-500' : ''}`} />
                <span>{currentPost?.likesCount || 0}</span>
              </button>
              <div className="flex items-center gap-1 text-xs font-mono text-neutral-500">
                <MessageSquare className="w-4 h-4" />
                <span>{currentPost?.comments?.length || 0}</span>
              </div>
              <button
                type="button"
                onClick={handleShare}
                className="flex items-center gap-1.5 font-mono text-xs font-medium px-3 py-1.5 rounded-lg border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 transition-all active:scale-95 cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-neutral-500" />
                <span>Share</span>
              </button>
            </div>



            <form onSubmit={handleCommentSubmit} className="flex gap-2">
              <input
                ref={commentInputRef}
                type="text"
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                placeholder="Write a comment... (Press 'C')"
                className="flex-1 px-3 py-2 text-xs rounded-xl border border-neutral-200 focus:outline-none focus:ring-1 focus:ring-black"
              />
              <button
                type="submit"
                className="bg-black text-white px-3 py-2 rounded-xl text-xs font-bold hover:bg-neutral-800 transition-colors"
              >
                Post
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
