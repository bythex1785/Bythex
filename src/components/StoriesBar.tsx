/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Plus, X, ChevronLeft, ChevronRight, Sparkles, Send, Flame, Tv, Film, Play, Pause, Volume2, VolumeX, Heart, MessageCircle, Share2, UploadCloud, ChevronDown, ChevronUp } from 'lucide-react';
import { User } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface VideoComment {
  id: string;
  username: string;
  name: string;
  avatar: string;
  content: string;
  createdAt: string;
}

interface VideoItem {
  id: string;
  userId: string;
  username: string;
  name: string;
  avatar: string;
  videoUrl: string;
  caption: string;
  views: string;
  likes: number;
  likedByUser?: boolean;
  comments: VideoComment[];
  createdAt: string;
}

interface StoryItem {
  id: string;
  type: 'image' | 'text';
  content: string; // Image URL or text content
  caption?: string;
  createdAt: string;
}

interface UserStoryGroup {
  userId: string;
  username: string;
  name: string;
  avatar: string;
  stories: StoryItem[];
}

interface StoriesBarProps {
  currentUser: User;
  onViewProfile?: (userId: string) => void;
}

// Solid design gradients for text-based stories
const PRESET_GRADIENTS = [
  'from-neutral-900 to-neutral-850',
  'from-indigo-950 via-slate-900 to-black',
  'from-cyan-950 via-neutral-900 to-blue-950',
  'from-stone-900 via-neutral-900 to-neutral-950'
];

// Beautiful preseeded images for creating a custom story
const STORY_IMAGE_PRESETS = [
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=600&q=80'
];

// Preset video paths (using reliable high performance mixkit loops)
const VIDEO_PRESETS = [
  { url: 'https://assets.mixkit.co/videos/preview/mixkit-forest-stream-with-sunbeams-33519-large.mp4', label: 'Sunlight Forest' },
  { url: 'https://assets.mixkit.co/videos/preview/mixkit-starry-night-sky-over-a-calm-lake-42848-large.mp4', label: 'Cosmic Starry Sky' },
  { url: 'https://assets.mixkit.co/videos/preview/mixkit-waves-surrounding-a-person-in-the-middle-of-the-ocean-43033-large.mp4', label: 'Surreal Ocean current' },
  { url: 'https://assets.mixkit.co/videos/preview/mixkit-urban-city-traffic-and-buildings-at-night-42861-large.mp4', label: 'Neon Tokyo lights' },
  { url: 'https://assets.mixkit.co/videos/preview/mixkit-animation-of-futuristic-devices-43098-large.mp4', label: 'Futuristic abstract' }
];

const DEFAULT_VIDEOS: VideoItem[] = [
  {
    id: 'vid_amelia_1',
    userId: 'user_amelia',
    username: 'amelia_codes',
    name: 'Amelia Chen',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-forest-stream-with-sunbeams-33519-large.mp4',
    caption: 'Sunbeams filtering through majestic redwoods 🌲 Slow morning in northern California. Taking a breath away from the screen.',
    views: '8.4K',
    likes: 124,
    comments: [
      {
        id: 'vc_1',
        username: 'ethan_flux',
        name: 'Ethan Vance',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
        content: 'This lighting is absolute perfection. Beautiful shot Amelia!',
        createdAt: '2h ago'
      },
      {
        id: 'vc_2',
        username: 'bythex',
        name: 'bythex official',
        avatar: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=150&q=80',
        content: 'Intense tranquility. Nature remains the gold standard of dynamic visual arrays.',
        createdAt: '1h ago'
      }
    ],
    createdAt: '3 hours ago'
  },
  {
    id: 'vid_btx_1',
    userId: 'user_bythex',
    username: 'bythex',
    name: 'bythex official',
    avatar: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=150&q=80',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-starry-night-sky-over-a-calm-lake-42848-large.mp4',
    caption: 'The vast cosmos above the mirror-calm waters. A study in nocturnal gradient transitions and absolute presence.',
    views: '12.8K',
    likes: 350,
    comments: [
      {
        id: 'vc_3',
        username: 'amelia_codes',
        name: 'Amelia Chen',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
        content: 'Makes me want to build a space simulation math engine immediately.',
        createdAt: '4h ago'
      }
    ],
    createdAt: '5 hours ago'
  },
  {
    id: 'vid_ethan_1',
    userId: 'user_ethan',
    username: 'ethan_flux',
    name: 'Ethan Vance',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-waves-surrounding-a-person-in-the-middle-of-the-ocean-43033-large.mp4',
    caption: 'Deep azure ocean swells 🌊 Testing generative water physics rendering in the workspace. Let yourself float.',
    views: '5.1K',
    likes: 92,
    comments: [
      {
        id: 'vc_4',
        username: 'bythex',
        name: 'bythex official',
        avatar: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=150&q=80',
        content: 'Therapeutic and rhythmic. Excellent work Ethan.',
        createdAt: '1h ago'
      }
    ],
    createdAt: '6 hours ago'
  }
];

export default function StoriesBar({ currentUser, onViewProfile }: StoriesBarProps) {
  // Initial pre-populated stories
  const [storyGroups, setStoryGroups] = useState<UserStoryGroup[]>(() => {
    const saved = localStorage.getItem('bythex_custom_stories');
    const customStoryItems: StoryItem[] = saved ? JSON.parse(saved) : [];

    const defaultGroups: UserStoryGroup[] = [
      {
        userId: 'user_bythex',
        username: 'bythex',
        name: 'bythex official',
        avatar: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=150&q=80',
        stories: [
          {
            id: 'btx_s1',
            type: 'image',
            content: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
            caption: 'Aesthetic integrity defines bythex. Keep layouts clean and spacious.',
            createdAt: '1h ago'
          },
          {
            id: 'btx_s2',
            type: 'text',
            content: 'We believe in intentional connections, silent interfaces, and premium creative streams. Write with clarity, live with purpose.',
            createdAt: '50m ago'
          }
        ]
      },
      {
        userId: 'user_amelia',
        username: 'amelia_codes',
        name: 'Amelia Chen',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
        stories: [
          {
            id: 'amelia_s1',
            type: 'image',
            content: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=800&q=80',
            caption: 'Refactoring layout-driven animations today. Loving motion/react fluidity!',
            createdAt: '2h ago'
          },
          {
            id: 'amelia_s2',
            type: 'image',
            content: 'https://images.unsplash.com/photo-1579202673506-ca3ce28943ef?auto=format&fit=crop&w=800&q=80',
            caption: 'Early morning typography pairings. Inter meets Space Grotesk.',
            createdAt: '1h ago'
          }
        ]
      },
      {
        userId: 'user_ethan',
        username: 'ethan_flux',
        name: 'Ethan Vance',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
        stories: [
          {
            id: 'ethan_s1',
            type: 'image',
            content: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
            caption: 'Generative math curves in JS. Letting mathematical formula dictate form.',
            createdAt: '4h ago'
          }
        ]
      }
    ];

    if (customStoryItems.length > 0) {
      const userGroup: UserStoryGroup = {
        userId: currentUser.id,
        username: currentUser.username,
        name: currentUser.name,
        avatar: currentUser.avatar,
        stories: customStoryItems
      };
      return [userGroup, ...defaultGroups];
    }

    return defaultGroups;
  });

  // Keep track of viewed story items via local storage to set ring styles
  const [viewedStoryIds, setViewedStoryIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('bythex_viewed_stories');
    return saved ? JSON.parse(saved) : [];
  });

  // Track state for creating a custom story
  const [showCreatorModal, setShowCreatorModal] = useState(false);
  const [creatorMsg, setCreatorMsg] = useState('');
  const [selectedPresetImg, setSelectedPresetImg] = useState<string | null>(null);
  const [storyType, setStoryType] = useState<'text' | 'image' | 'video'>('text');

  // Video states
  const [videos, setVideos] = useState<VideoItem[]>(() => {
    const saved = localStorage.getItem('bythex_custom_videos');
    return saved ? JSON.parse(saved) : DEFAULT_VIDEOS;
  });
  const [activeVideoIndex, setActiveVideoIndex] = useState<number | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [showComments, setShowComments] = useState(false);
  const [newCommentText, setNewCommentText] = useState('');
  const [selectedPresetVideo, setSelectedPresetVideo] = useState<string | null>(null);
  const [customVideoUrl, setCustomVideoUrl] = useState('');
  const [showMuteTooltip, setShowMuteTooltip] = useState(true);

  // Track story playing state
  const [activeGroupIndex, setActiveGroupIndex] = useState<number | null>(null);
  const [activeStoryIndex, setActiveStoryIndex] = useState<number>(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Time-tracking references
  const progressIntervalRef = useRef<number | null>(null);
  const lastTickTimeRef = useRef<number>(Date.now());

  // Swipe mechanics for video reels (Swipe Up for next video, Swipe Down for previous video)
  const swipeStartYRef = useRef<number | null>(null);
  const swipeStartXRef = useRef<number | null>(null);
  const isSwipingRef = useRef<boolean>(false);

  // Save custom stories
  const saveCustomStories = (items: StoryItem[]) => {
    localStorage.setItem('bythex_custom_stories', JSON.stringify(items));
    
    // Update local react state
    setStoryGroups(prev => {
      const exists = prev.some(g => g.userId === currentUser.id);
      const userGroup: UserStoryGroup = {
        userId: currentUser.id,
        username: currentUser.username,
        name: currentUser.name,
        avatar: currentUser.avatar,
        stories: items
      };

      if (items.length === 0) {
        return prev.filter(g => g.userId !== currentUser.id);
      }

      if (exists) {
        return prev.map(g => g.userId === currentUser.id ? userGroup : g);
      } else {
        return [userGroup, ...prev];
      }
    });
  };

  // Add story to viewed tracker
  const markStoryAsViewed = (storyId: string) => {
    if (!viewedStoryIds.includes(storyId)) {
      const updated = [...viewedStoryIds, storyId];
      setViewedStoryIds(updated);
      localStorage.setItem('bythex_viewed_stories', JSON.stringify(updated));
    }
  };

  // Check if a group has unviewed stories
  const hasUnviewedStories = (group: UserStoryGroup) => {
    return group.stories.some(s => !viewedStoryIds.includes(s.id));
  };

  // Play controls
  const startPlayingGroup = (groupIndex: number) => {
    setActiveGroupIndex(groupIndex);
    
    // Find first unviewed story, or default to the first one
    const group = storyGroups[groupIndex];
    let firstUnviewed = 0;
    for (let i = 0; i < group.stories.length; i++) {
      if (!viewedStoryIds.includes(group.stories[i].id)) {
        firstUnviewed = i;
        break;
      }
    }
    
    setActiveStoryIndex(firstUnviewed);
    setProgress(0);
    setIsPaused(false);
  };

  const closePlayer = () => {
    setActiveGroupIndex(null);
    setProgress(0);
    setIsPaused(false);
  };

  const handleNextStory = () => {
    if (activeGroupIndex === null) return;
    const group = storyGroups[activeGroupIndex];
    
    // If there is another story in this group
    if (activeStoryIndex < group.stories.length - 1) {
      markStoryAsViewed(group.stories[activeStoryIndex].id);
      setActiveStoryIndex(prev => prev + 1);
      setProgress(0);
    } else {
      // Last story in current group, proceed to next user group if available
      markStoryAsViewed(group.stories[activeStoryIndex].id);
      if (activeGroupIndex < storyGroups.length - 1) {
        setActiveGroupIndex(prev => prev + 1);
        setActiveStoryIndex(0);
        setProgress(0);
      } else {
        // Last story of last group, completely done playing
        closePlayer();
      }
    }
  };

  const handlePrevStory = () => {
    if (activeGroupIndex === null) return;
    
    if (activeStoryIndex > 0) {
      setActiveStoryIndex(prev => prev - 1);
      setProgress(0);
    } else {
      // Go back to previous user group if available
      if (activeGroupIndex > 0) {
        const prevGroup = storyGroups[activeGroupIndex - 1];
        setActiveGroupIndex(prev => prev - 1);
        setActiveStoryIndex(prevGroup.stories.length - 1);
        setProgress(0);
      } else {
        // First story of first group, simply restart the timer
        setProgress(0);
      }
    }
  };

  // Auto progression with custom ticks for pause support
  useEffect(() => {
    if (activeGroupIndex === null) {
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
      return;
    }

    const duration = 5000; // 5 seconds per story
    const tickRate = 50; // Update progress every 50ms

    progressIntervalRef.current = window.setInterval(() => {
      if (!isPaused) {
        setProgress(prev => {
          const nextVal = prev + (tickRate / duration) * 100;
          if (nextVal >= 100) {
            handleNextStory();
            return 0;
          }
          return nextVal;
        });
      }
    }, tickRate);

    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, [activeGroupIndex, activeStoryIndex, isPaused, activeGroupIndex !== null ? storyGroups[activeGroupIndex ?? 0] : null]);

  // Mark currently active slide as viewed
  useEffect(() => {
    if (activeGroupIndex !== null) {
      const activeGroup = storyGroups[activeGroupIndex];
      const activeStory = activeGroup.stories[activeStoryIndex];
      if (activeStory) {
        markStoryAsViewed(activeStory.id);
      }
    }
  }, [activeGroupIndex, activeStoryIndex]);

  // Handle keyboard events
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeGroupIndex === null) return;
      if (e.key === 'ArrowRight') {
        handleNextStory();
      } else if (e.key === 'ArrowLeft') {
        handlePrevStory();
      } else if (e.key === 'Escape') {
        closePlayer();
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPaused(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeGroupIndex, activeStoryIndex, activeGroupIndex !== null ? storyGroups[activeGroupIndex ?? 0] : null]);

  // Create a new custom story
  const handleCreateStorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (storyType === 'text' && !creatorMsg.trim()) return;
    if (storyType === 'image' && !selectedPresetImg) return;
    if (storyType === 'video' && !selectedPresetVideo && !customVideoUrl.trim()) return;

    if (storyType === 'video') {
      const finalVideoUrl = customVideoUrl.trim() || selectedPresetVideo || VIDEO_PRESETS[0].url;
      const newVideo: VideoItem = {
        id: `vid_custom_${Date.now()}`,
        userId: currentUser.id,
        username: currentUser.username,
        name: currentUser.name,
        avatar: currentUser.avatar,
        videoUrl: finalVideoUrl,
        caption: creatorMsg.trim() || 'Custom aesthetic loop 🎥',
        views: '1',
        likes: 0,
        likedByUser: false,
        comments: [],
        createdAt: 'Just now'
      };

      const updatedVideos = [newVideo, ...videos];
      setVideos(updatedVideos);
      localStorage.setItem('bythex_custom_videos', JSON.stringify(updatedVideos));

      // Auto-open video stream on the newly shared video!
      setActiveVideoIndex(0);
      setCustomVideoUrl('');
      setSelectedPresetVideo(null);
      setCreatorMsg('');
      setShowCreatorModal(false);
      return;
    }

    const newStory: StoryItem = {
      id: `story_${Date.now()}`,
      type: storyType,
      content: storyType === 'image' ? (selectedPresetImg || STORY_IMAGE_PRESETS[0]) : creatorMsg,
      caption: storyType === 'image' ? creatorMsg : undefined,
      createdAt: 'Just now'
    };

    // Grab current ones
    const saved = localStorage.getItem('bythex_custom_stories');
    const customStoryItems: StoryItem[] = saved ? JSON.parse(saved) : [];
    const updated = [newStory, ...customStoryItems];
    
    saveCustomStories(updated);

    // Reset fields
    setCreatorMsg('');
    setSelectedPresetImg(null);
    setStoryType('text');
    setShowCreatorModal(false);
  };

  const handleLikeVideo = (idx: number) => {
    const updated = videos.map((video, curIdx) => {
      if (curIdx === idx) {
        const likedByUser = !video.likedByUser;
        return {
          ...video,
          likedByUser,
          likes: likedByUser ? video.likes + 1 : video.likes - 1
        };
      }
      return video;
    });
    setVideos(updated);
    localStorage.setItem('bythex_custom_videos', JSON.stringify(updated));
  };

  const handleAddComment = (idx: number, text: string) => {
    if (!text.trim()) return;
    const newComment: VideoComment = {
      id: `vc_custom_${Date.now()}`,
      username: currentUser.username,
      name: currentUser.name,
      avatar: currentUser.avatar,
      content: text.trim(),
      createdAt: 'Just now'
    };

    const updated = videos.map((video, curIdx) => {
      if (curIdx === idx) {
        return {
          ...video,
          comments: [...video.comments, newComment]
        };
      }
      return video;
    });
    setVideos(updated);
    localStorage.setItem('bythex_custom_videos', JSON.stringify(updated));
    setNewCommentText('');
  };

  // Delete all your stories
  const handleDeleteYourStories = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("Do you want to clear your current broadcasted stories?")) {
      saveCustomStories([]);
    }
  };

  // Unified pointer action handling (covers mouse drag AND finger swipes cleanly)
  const handlePointerDown = (e: React.PointerEvent) => {
    // Only detect swipe if NOT clicking an input, textarea, button or direct interactive elements
    if ((e.target as HTMLElement).closest('input, textarea, button, form, .cursor-pointer')) {
      return;
    }
    swipeStartYRef.current = e.clientY;
    swipeStartXRef.current = e.clientX;
    isSwipingRef.current = true;
  };

  const handlePointerUp = (e: React.PointerEvent, currentIndex: number | null) => {
    if (!isSwipingRef.current || swipeStartYRef.current === null || swipeStartXRef.current === null || currentIndex === null) {
      isSwipingRef.current = false;
      return;
    }
    
    const endY = e.clientY;
    const endX = e.clientX;
    const diffY = swipeStartYRef.current - endY; // positive diffY means swipe up
    const diffX = swipeStartXRef.current - endX;

    // Minimum swipe threshold of 45px, with Y deviation being larger than X deviation
    if (Math.abs(diffY) > 45 && Math.abs(diffY) > Math.abs(diffX)) {
      if (diffY > 0) {
        // Swiped UP -> Go to next video
        if (currentIndex < videos.length - 1) {
          setActiveVideoIndex(currentIndex + 1);
        } else {
          setActiveVideoIndex(0); // loop
        }
        setShowComments(false);
      } else {
        // Swiped DOWN -> Go to previous video
        if (currentIndex > 0) {
          setActiveVideoIndex(currentIndex - 1);
        } else {
          setActiveVideoIndex(videos.length - 1); // loop
        }
        setShowComments(false);
      }
    }
    
    swipeStartYRef.current = null;
    swipeStartXRef.current = null;
    isSwipingRef.current = false;
  };

  // Helper gradient determination
  const getTextStoryGradient = (id: string) => {
    const code = id.charCodeAt(id.length - 1) || 0;
    return PRESET_GRADIENTS[code % PRESET_GRADIENTS.length];
  };

  return (
    <div id="stories-view-bar" className="bg-white border-b border-neutral-200 px-5 pt-3 pb-4 select-none relative">
      {/* Dynamic top bar for videos */}
      <div id="stories-video-header" className="flex items-center justify-between mb-3 pb-2 border-b border-neutral-100">
        <div className="flex items-center gap-2">
          <div className="relative flex items-center justify-center">
            <span className="absolute inline-flex h-2 w-2 rounded-full bg-red-500 opacity-75 animate-ping" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500" />
          </div>
          <span className="font-display font-medium text-[11px] text-neutral-800 tracking-wider uppercase flex items-center gap-1.5">
            <Tv className="w-3.5 h-3.5 text-neutral-700" />
            Broadcast Videos
          </span>
        </div>
        <button
          id="btn-open-video-reels"
          onClick={() => {
            setActiveVideoIndex(0);
            setIsMuted(true);
          }}
          className="bg-neutral-900 hover:bg-black text-white text-[10px] font-bold px-3 py-1.5 rounded-xl uppercase tracking-wider flex items-center gap-1.5 transition-all select-none shadow-sm active:scale-95 group"
        >
          <Film className="w-3.5 h-3.5 text-indigo-400 group-hover:rotate-12 transition-transform" />
          Watch Streams
        </button>
      </div>

      {/* Horizontal horizontal flex container */}
      <div 
        id="stories-scroll-container" 
        className="flex items-center gap-4.5 overflow-x-auto scrollbar-none py-1"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        
        {/* Slot 0: Immersive Video Reels Circle Trigger */}
        <div 
          onClick={() => {
            setActiveVideoIndex(0);
            setIsMuted(true);
          }}
          className="flex flex-col items-center flex-shrink-0 cursor-pointer group"
          title="Watch player streams"
        >
          <div className="relative">
            <div className="rounded-xl bg-gradient-to-tr from-rose-500 via-pink-600 to-amber-500 p-[2px] group-hover:scale-105 transition-all shadow-sm">
              <div className="w-13 h-13 rounded-[10px] bg-neutral-950 flex flex-col items-center justify-center text-white relative">
                <Play className="w-5 h-5 text-indigo-100 fill-white/10" />
                <span className="absolute top-1 right-1 flex h-1 w-1">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1 w-1 bg-red-500"></span>
                </span>
              </div>
            </div>
          </div>
          <span className="font-sans text-[10px] font-bold text-neutral-700 group-hover:text-black tracking-wide uppercase text-center mt-1.5 leading-none">
            REELS
          </span>
        </div>

        {/* Separator Line */}
        <div className="h-10 w-[1px] bg-neutral-150 inline-block flex-shrink-0" />

        {/* Slot 1: Your custom Story controller */}
        <div 
          onClick={() => {
            const userGroupIndex = storyGroups.findIndex(g => g.userId === currentUser.id);
            if (userGroupIndex !== -1) {
              startPlayingGroup(userGroupIndex);
            } else {
              setShowCreatorModal(true);
            }
          }}
          className="flex flex-col items-center flex-shrink-0 cursor-pointer group select-none"
        >
          <div className="relative">
            {/* Checked ring logic */}
            {(() => {
              const userGroup = storyGroups.find(g => g.userId === currentUser.id);
              if (userGroup && userGroup.stories.length > 0) {
                const unviewed = hasUnviewedStories(userGroup);
                return (
                  <div className={`rounded-xl p-[2px] transition-transform duration-200 ${
                    unviewed 
                      ? 'bg-gradient-to-tr from-cyan-500 via-indigo-600 to-amber-400 group-hover:scale-105' 
                      : 'border border-neutral-200 p-[2.5px] group-hover:border-neutral-400'
                  }`}>
                    <img 
                      src={currentUser.avatar} 
                      alt="Your avatar" 
                      className="w-13 h-13 rounded-[10px] object-cover bg-neutral-100"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                );
              }
              
              // No story yet: show clean grey circle with plus trigger
              return (
                <div className="relative rounded-xl border border-neutral-200/80 p-[2.5px] group-hover:border-neutral-400 group-hover:scale-105 transition-all">
                  <img 
                    src={currentUser.avatar} 
                    alt="Your avatar" 
                    className="w-13 h-13 rounded-[10px] object-cover bg-neutral-100 opacity-90"
                    referrerPolicy="no-referrer"
                  />
                  {/* Plus badge badge widget */}
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-black rounded-lg border border-white flex items-center justify-center text-white shadow-sm hover:scale-110 transition-transform">
                    <Plus className="w-3.5 h-3.5 stroke-[3px]" />
                  </div>
                </div>
              );
            })()}
          </div>
          
          <div className="text-center w-15 mt-1.5 flex items-center justify-center gap-0.5">
            <span className="font-sans text-[11px] font-medium text-neutral-600 group-hover:text-black truncate leading-none">
              Your Story
            </span>
            {storyGroups.some(g => g.userId === currentUser.id) && (
              <button 
                onClick={handleDeleteYourStories}
                title="Delete your story" 
                className="text-neutral-400 hover:text-red-500 transition-colors p-0.5 rounded"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            )}
          </div>
        </div>

        {/* Separator Line */}
        <div className="h-10 w-[1px] bg-neutral-150 inline-block flex-shrink-0" />

        {/* Slot 2: All other stories loop */}
        {storyGroups
          .filter(g => g.userId !== currentUser.id)
          .map((group, absoluteIdx) => {
            const hasUnread = hasUnviewedStories(group);
            const actualGroupIdx = storyGroups.findIndex(g => g.userId === group.userId);
            
            return (
              <div
                key={group.userId}
                onClick={() => startPlayingGroup(actualGroupIdx)}
                className="flex flex-col items-center flex-shrink-0 cursor-pointer group"
              >
                <div className="relative">
                  {/* Beautiful status outer rings */}
                  <div className={`rounded-xl transition-all duration-200 ${
                    hasUnread 
                      ? 'bg-gradient-to-tr from-cyan-500 via-indigo-600 to-amber-400 p-[2px] group-hover:scale-105 shadow-sm' 
                      : 'border border-neutral-200 p-[2.5px] group-hover:border-neutral-400'
                  }`}>
                    <img 
                      src={group.avatar} 
                      alt={group.name} 
                      className="w-13 h-13 rounded-[10px] object-cover bg-neutral-100"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  
                  {/* Miniature brand verification dot */}
                  <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-blue-500 text-white rounded-full border border-white flex items-center justify-center text-[8px] font-black leading-none">✓</span>
                </div>
                
                <span className="font-sans text-[11px] font-medium text-neutral-600 group-hover:text-black tracking-tight truncate w-14 text-center mt-1.5 leading-none">
                  {group.name.split(' ')[0]}
                </span>
              </div>
            );
          })}
      </div>

      {/* 🌟 STORIES LIVE SNEAK-PEEK FEED (What others added - see and enlarge!) */}
      <div id="stories-sneak-peek-container" className="mt-4 pt-3 border-t border-neutral-150/60 select-none">
        <div className="flex items-center justify-between mb-2.5 px-1">
          <div className="flex items-center gap-1.5 text-neutral-800">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600" />
            </span>
            <span className="font-display font-bold text-[11px] text-neutral-800 tracking-wider uppercase flex items-center gap-1">
              Live Broadcast Feed
            </span>
          </div>
          <span className="font-mono text-[9px] text-neutral-400 font-bold uppercase tracking-wider">
            Click Card to Enlarge
          </span>
        </div>

        <div 
          id="stories-sneak-peek-list" 
          className="flex gap-3 overflow-x-auto pb-1 scrollbar-none"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {storyGroups
            .filter(g => g.userId !== currentUser.id)
            .flatMap(group => 
              group.stories.map((story, storyIdx) => ({
                group,
                story,
                storyIdx
              }))
            )
            .map(({ group, story, storyIdx }) => {
              const actualGroupIdx = storyGroups.findIndex(g => g.userId === group.userId);
              
              if (story.type === 'image') {
                return (
                  <div
                    key={`${group.userId}_story_${story.id}`}
                    onClick={() => {
                      setActiveGroupIndex(actualGroupIdx);
                      setActiveStoryIndex(storyIdx);
                      setProgress(0);
                      setIsPaused(false);
                    }}
                    className="relative flex-shrink-0 w-[110px] h-[150px] rounded-xl overflow-hidden border border-neutral-200/80 hover:border-neutral-900 transition-all cursor-pointer group shadow-xs bg-neutral-950"
                  >
                    <img
                      src={story.content}
                      alt={story.caption || 'Story preview'}
                      className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent flex flex-col justify-between p-2">
                      {/* Top User Info Bar */}
                      <div className="flex items-center gap-1 bg-black/40 backdrop-blur-xs rounded-full p-0.5 pr-2 max-w-full">
                        <img
                          src={group.avatar}
                          alt={group.name}
                          className="w-4.5 h-4.5 rounded-full object-cover border border-white/40 flex-shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <span className="text-[8px] font-sans font-bold text-white truncate drop-shadow-md">
                          @{group.username.split('_')[0]}
                        </span>
                      </div>
                      
                      {/* Optional Overlay Caption text */}
                      {story.caption ? (
                        <p className="text-[9px] font-sans text-neutral-100 font-medium leading-tight line-clamp-2 drop-shadow-md">
                          {story.caption}
                        </p>
                      ) : (
                        <span className="text-[8px] font-mono text-neutral-400 tracking-wider uppercase">Artwork 🎨</span>
                      )}
                    </div>
                  </div>
                );
              } else {
                return (
                  <div
                    key={`${group.userId}_story_${story.id}`}
                    onClick={() => {
                      setActiveGroupIndex(actualGroupIdx);
                      setActiveStoryIndex(storyIdx);
                      setProgress(0);
                      setIsPaused(false);
                    }}
                    className={`relative flex-shrink-0 w-[110px] h-[150px] rounded-xl bg-gradient-to-tr ${getTextStoryGradient(story.id)} border border-neutral-200/80 hover:border-neutral-900 transition-all cursor-pointer group shadow-xs flex flex-col justify-between p-2`}
                  >
                    {/* Top User Info Bar */}
                    <div className="flex items-center gap-1 bg-black/30 backdrop-blur-xs rounded-full p-0.5 pr-2 w-max max-w-full">
                      <img
                        src={group.avatar}
                        alt={group.name}
                        className="w-4.5 h-4.5 rounded-full object-cover border border-white/40 flex-shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <span className="text-[8px] font-sans font-bold text-white truncate drop-shadow-md">
                        @{group.username.split('_')[0]}
                      </span>
                    </div>

                    {/* Content text */}
                    <p className="text-[9px] font-sans font-semibold text-white tracking-wide text-center leading-normal line-clamp-4 drop-shadow-md my-auto px-1">
                      "{story.content}"
                    </p>

                    <span className="text-[8px] font-mono text-neutral-300 tracking-wider uppercase self-center mt-auto">Sparks ✨</span>
                  </div>
                );
              }
            })}
        </div>
      </div>

      {/* 🚀 LIGHTWEIGHT CREATOR POPUP MODAL (Add custom narrative!) */}
      <AnimatePresence>
        {showCreatorModal && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-neutral-200 shadow-xl rounded-2xl w-full max-w-md overflow-hidden"
            >
              <div className="border-b border-neutral-100 px-5 py-4 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-neutral-900">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <h3 className="font-display font-bold text-sm tracking-tight text-neutral-900">Broadcast a Story</h3>
                </div>
                <button 
                  onClick={() => setShowCreatorModal(false)}
                  className="p-1 rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 transition"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              <form onSubmit={handleCreateStorySubmit} className="p-5 flex flex-col gap-4">
                {/* Selector Type */}
                <div className="bg-neutral-100 p-1 rounded-xl flex gap-1">
                  <button
                    type="button"
                    onClick={() => setStoryType('text')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold select-none transition-all ${
                      storyType === 'text' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-800'
                    }`}
                  >
                    Typography
                  </button>
                  <button
                    type="button"
                    onClick={() => setStoryType('image')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold select-none transition-all ${
                      storyType === 'image' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-800'
                    }`}
                  >
                    Artwork
                  </button>
                  <button
                    type="button"
                    onClick={() => setStoryType('video')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold select-none transition-all ${
                      storyType === 'video' ? 'bg-white text-neutral-950 shadow-sm text-neutral-900' : 'text-neutral-500 hover:text-neutral-800'
                    }`}
                  >
                    Cinematic Reel
                  </button>
                </div>

                {/* Main input content container */}
                {storyType === 'text' ? (
                  <div className="flex flex-col gap-1.5">
                    <label className="font-mono text-[10px] text-neutral-400 uppercase">Interactive message</label>
                    <textarea
                      placeholder="Input elegant thoughts to display vertically..."
                      value={creatorMsg}
                      onChange={(e) => setCreatorMsg(e.target.value)}
                      maxLength={140}
                      rows={3}
                      className="border border-neutral-200 rounded-xl p-3 text-sm focus:outline-none focus:border-neutral-400 resize-none font-sans"
                    />
                    <div className="text-right font-mono text-[9px] text-neutral-400">
                      {creatorMsg.length}/140 characters
                    </div>
                  </div>
                ) : storyType === 'image' ? (
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1.5">
                      <label className="font-mono text-[10px] text-neutral-400 uppercase">Select minimal canvas background</label>
                      <div className="grid grid-cols-5 gap-2">
                        {STORY_IMAGE_PRESETS.map((url, i) => (
                          <div 
                            key={i}
                            onClick={() => setSelectedPresetImg(url)}
                            className={`aspect-square rounded-lg overflow-hidden cursor-pointer border-2 transition-all ${
                              selectedPresetImg === url ? 'border-indigo-600 scale-105 skeleton-ring' : 'border-transparent opacity-80 hover:opacity-100'
                            }`}
                          >
                            <img src={url} className="w-full h-full object-cover" />
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="font-mono text-[10px] text-neutral-400 uppercase">Overlay Caption (optional)</label>
                      <input
                        type="text"
                        placeholder="Overlay summary text..."
                        value={creatorMsg}
                        onChange={(e) => setCreatorMsg(e.target.value)}
                        maxLength={60}
                        className="border border-neutral-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-neutral-400 font-sans"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1.5">
                      <label className="font-mono text-[10px] text-neutral-400 uppercase">Select Preseeded Loop</label>
                      <div className="grid grid-cols-5 gap-2">
                        {VIDEO_PRESETS.map((item, i) => (
                          <div 
                            key={i}
                            onClick={() => {
                              setSelectedPresetVideo(item.url);
                              setCustomVideoUrl('');
                            }}
                            className={`aspect-square rounded-lg overflow-hidden cursor-pointer border-2 transition-all bg-neutral-900 flex flex-col items-center justify-center text-white text-[9px] relative group ${
                              selectedPresetVideo === item.url ? 'border-indigo-600 scale-105' : 'border-transparent opacity-70 hover:opacity-100'
                            }`}
                            title={item.label}
                          >
                            <Play className="w-4 h-4 fill-white" />
                            <span className="absolute bottom-0 inset-x-0 bg-black/60 text-[7px] font-mono text-white text-center py-0.5 truncate">
                              {item.label.split(' ')[0]}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="font-mono text-[10px] text-neutral-400 uppercase">Or Dynamic MP4 Direct Stream Link URL</label>
                      <input
                        type="text"
                        placeholder="https://assets.mixkit.co/videos/preview/..."
                        value={customVideoUrl}
                        onChange={(e) => {
                          setCustomVideoUrl(e.target.value);
                          setSelectedPresetVideo(null);
                        }}
                        className="border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-neutral-400 font-sans"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="font-mono text-[10px] text-neutral-400 uppercase">Overlay Caption / Description</label>
                      <input
                        type="text"
                        placeholder="Enter dynamic descriptions..."
                        value={creatorMsg}
                        onChange={(e) => setCreatorMsg(e.target.value)}
                        maxLength={90}
                        className="border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-neutral-400 font-sans"
                      />
                    </div>
                  </div>
                )}

                {/* Submissions */}
                <button
                  type="submit"
                  disabled={storyType === 'text' ? !creatorMsg.trim() : storyType === 'image' ? !selectedPresetImg : (!selectedPresetVideo && !customVideoUrl.trim())}
                  className="bg-black text-white hover:bg-neutral-800 disabled:bg-neutral-200 disabled:text-neutral-400 font-medium py-3 rounded-xl text-xs flex items-center justify-center gap-2 select-none"
                >
                  <Send className="w-3.5 h-3.5" />
                  {storyType === 'video' ? 'Publish Cinematic Reel' : 'Publish Live Story'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 🔮 IMMERSIVE STORIES VIEWER OVERLAY CANVAS (Aesthetic high-fidelity beauty!) */}
      <AnimatePresence>
        {activeGroupIndex !== null && (
          <div 
            className="fixed inset-0 z-50 bg-neutral-950/98 md:backdrop-blur-xl flex items-center justify-center select-none"
            onClick={closePlayer}
          >
            {/* Main Interactive Story Card Box */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative w-full max-w-[440px] aspect-[9/16] max-h-[820px] bg-neutral-900 md:rounded-3xl shadow-2xl flex flex-col justify-between overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              
              {/* Progress Bar Indicators (Splits based on slides count) */}
              <div className="absolute top-3.5 left-3.5 right-3.5 z-30 flex gap-1 px-1">
                {storyGroups[activeGroupIndex].stories.map((story, idx) => {
                  let fillPercent = 0;
                  if (idx < activeStoryIndex) fillPercent = 100;
                  else if (idx === activeStoryIndex) fillPercent = progress;
                  
                  return (
                    <div key={story.id} className="h-1 bg-white/20 rounded-full flex-grow overflow-hidden">
                      <div 
                        className="h-full bg-white transition-all duration-75 ease-linear"
                        style={{ width: `${fillPercent}%` }}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Story Header overlay metadata */}
              <div className="absolute top-7 left-5 right-5 z-20 flex items-center justify-between">
                <div 
                  className="flex items-center gap-2.5 cursor-pointer"
                  onClick={() => {
                    if (onViewProfile) {
                      onViewProfile(storyGroups[activeGroupIndex].userId);
                      closePlayer();
                    }
                  }}
                >
                  <img 
                    src={storyGroups[activeGroupIndex].avatar} 
                    alt="avatar" 
                    className="w-10 h-10 rounded-full object-cover border border-white/25 shadow-sm"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h4 className="font-sans text-xs font-bold text-white flex items-center gap-1 leading-none shadow-text drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">
                      {storyGroups[activeGroupIndex].name}
                      <span className="text-blue-400 text-[10px]">✓</span>
                    </h4>
                    <span className="font-mono text-[9px] text-neutral-300 leading-none drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">
                      {storyGroups[activeGroupIndex].stories[activeStoryIndex].createdAt}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button 
                    onClick={() => setIsPaused(prev => !prev)}
                    className="p-1.5 rounded-full bg-black/20 hover:bg-black/40 text-white backdrop-blur-md outline-none transition"
                    title={isPaused ? "Play" : "Pause"}
                  >
                    <span className="font-mono text-[9px] font-bold uppercase tracking-widest leading-none">
                      {isPaused ? 'Resume' : 'Pause'}
                    </span>
                  </button>
                  <button 
                    onClick={closePlayer}
                    className="p-1.5 rounded-full bg-black/20 hover:bg-black/40 text-white backdrop-blur-md outline-none transition"
                    title="Close Stories"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Actual Story Media Rendering Card */}
              <div 
                className="flex-1 w-full h-full relative"
                onMouseDown={() => setIsPaused(true)}
                onMouseUp={() => setIsPaused(false)}
                onTouchStart={() => setIsPaused(true)}
                onTouchEnd={() => setIsPaused(false)}
              >
                {storyGroups[activeGroupIndex].stories[activeStoryIndex]?.type === 'image' ? (
                  <div className="w-full h-full bg-black flex items-center justify-center">
                    <img 
                      src={storyGroups[activeGroupIndex].stories[activeStoryIndex].content} 
                      alt="Story Content" 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                    
                    {/* Optional overlay caption */}
                    {storyGroups[activeGroupIndex].stories[activeStoryIndex].caption && (
                      <div className="absolute bottom-16 left-4 right-4 bg-black/60 backdrop-blur-md border border-white/10 rounded-2xl p-4 text-center">
                        <p className="font-sans text-xs text-white leading-relaxed font-semibold">
                          {storyGroups[activeGroupIndex].stories[activeStoryIndex].caption}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  /* Typographic story background slide */
                  <div className={`w-full h-full bg-gradient-to-tr ${getTextStoryGradient(storyGroups[activeGroupIndex].stories[activeStoryIndex].id)} flex items-center justify-center p-8 text-center`}>
                    <div className="flex flex-col items-center gap-3">
                      <Flame className="w-7 h-7 text-indigo-500 animate-pulse" />
                      <p className="font-display font-medium text-lg leading-relaxed text-white tracking-wide max-w-xs drop-shadow-md">
                        "{storyGroups[activeGroupIndex].stories[activeStoryIndex].content}"
                      </p>
                    </div>
                  </div>
                )}

                {/* Interactive Click overlay for screen left/right regions to traverse easily */}
                <div 
                  className="absolute inset-y-0 left-0 w-1/4 z-10 cursor-col-resize cursor-pointer"
                  onClick={(e) => { e.stopPropagation(); handlePrevStory(); }}
                  title="Previous Slide"
                />
                <div 
                  className="absolute inset-y-0 right-0 w-1/4 z-10 cursor-col-resize cursor-pointer"
                  onClick={(e) => { e.stopPropagation(); handleNextStory(); }}
                  title="Next Slide"
                />
              </div>

              {/* Keyboard tips and navigation arrows left/right on desktops */}
              <div className="absolute inset-y-1/2 left-4 z-20 hidden md:block">
                <button 
                  onClick={(e) => { e.stopPropagation(); handlePrevStory(); }}
                  className="p-2 rounded-full bg-black/30 backdrop-blur-lg hover:bg-black/60 border border-white/10 text-white transition transition-transform hover:-translate-x-0.5"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              </div>
              <div className="absolute inset-y-1/2 right-4 z-20 hidden md:block">
                <button 
                  onClick={(e) => { e.stopPropagation(); handleNextStory(); }}
                  className="p-2 rounded-full bg-black/30 backdrop-blur-lg hover:bg-black/60 border border-white/10 text-white transition transition-transform hover:translate-x-0.5"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* Footer Indicator tip */}
              <div className="h-12 bg-neutral-950 flex items-center justify-center border-t border-neutral-900/40 select-none z-10">
                <span className="font-mono text-[9px] text-neutral-500 uppercase tracking-widest flex items-center gap-1">
                  Spacebar to pause • Tap edges to flip
                </span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 🎬 DYNAMIC IMMERSIVE VIDEO REELS OVERLAY STREAMS (High-Fidelity Cinema Experience) */}
      <AnimatePresence>
        {activeVideoIndex !== null && (
          <div 
            className="fixed inset-0 z-50 bg-black/95 md:backdrop-blur-xl flex items-center justify-center select-none"
            onClick={() => {
              setActiveVideoIndex(null);
              setShowComments(false);
            }}
          >
            {/* Main Video Body Frame */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative w-full max-w-[420px] aspect-[9/16] max-h-[780px] bg-neutral-950 md:rounded-3xl shadow-2xl flex flex-col justify-between overflow-hidden border border-neutral-850 touch-none cursor-grab active:cursor-grabbing"
              onClick={(e) => e.stopPropagation()}
              onPointerDown={handlePointerDown}
              onPointerUp={(e) => handlePointerUp(e, activeVideoIndex)}
            >
              {/* HTML5 video element */}
              <div className="absolute inset-0 bg-black flex items-center justify-center">
                <video
                  key={videos[activeVideoIndex].videoUrl + activeVideoIndex}
                  src={videos[activeVideoIndex].videoUrl}
                  autoPlay
                  loop
                  muted={isMuted}
                  playsInline
                  className="w-full h-full object-cover"
                />
                
                {/* Mute indication flash overlay toast */}
                {showMuteTooltip && isMuted && (
                  <div 
                    onClick={() => {
                      setIsMuted(false);
                      setShowMuteTooltip(false);
                    }}
                    className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 cursor-pointer group"
                  >
                    <div className="bg-black/80 hover:bg-black backdrop-blur-md px-4 py-2.5 rounded-full border border-white/10 flex items-center gap-2 text-white text-xs font-semibold animate-pulse transition">
                      <VolumeX className="w-4 h-4 text-rose-400 animate-bounce" />
                      <span>Tap to unmute stream sound</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Close Button top-right over video */}
              <div className="absolute top-4 right-4 z-30 flex items-center gap-2">
                <button
                  onClick={() => {
                    setActiveVideoIndex(null);
                    setShowComments(false);
                  }}
                  className="p-2 bg-black/40 hover:bg-black/60 text-white backdrop-blur-md rounded-full border border-white/10 transition outline-none"
                  title="Close player"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              {/* Action Sidebar on the right */}
              <div className="absolute right-3.5 bottom-24 z-30 flex flex-col items-center gap-4">
                {/* User avatar who posted it */}
                <div 
                  onClick={() => {
                    if (onViewProfile) {
                      onViewProfile(videos[activeVideoIndex].userId);
                      setActiveVideoIndex(null);
                    }
                  }}
                  className="w-10 h-10 rounded-full border-2 border-white/80 overflow-hidden cursor-pointer hover:scale-105 active:scale-95 transition-all shadow-md bg-neutral-900"
                  title={`View ${videos[activeVideoIndex].username}'s profile`}
                >
                  <img src={videos[activeVideoIndex].avatar} className="w-full h-full object-cover" alt="avatar" referrerPolicy="no-referrer" />
                </div>

                {/* Like video */}
                <button
                  onClick={() => handleLikeVideo(activeVideoIndex)}
                  className="flex flex-col items-center gap-1 group active:scale-90 transition-transform focus:outline-none"
                >
                  <div className={`p-3 bg-black/40 hover:bg-black/60 backdrop-blur-md border border-white/10 rounded-full transition-all group-hover:scale-110 ${
                    videos[activeVideoIndex].likedByUser ? 'text-rose-500 bg-rose-950/20 border-rose-500/20 shadow-rose-950/50' : 'text-white'
                  }`}>
                    <Heart className={`w-4.5 h-4.5 ${videos[activeVideoIndex].likedByUser ? 'fill-current' : ''}`} />
                  </div>
                  <span className="font-mono text-[10px] text-white font-bold drop-shadow">
                    {videos[activeVideoIndex].likes}
                  </span>
                </button>

                {/* Toggle Comments Sheet */}
                <button
                  onClick={() => setShowComments(!showComments)}
                  className="flex flex-col items-center gap-1 group active:scale-90 transition-transform focus:outline-none"
                >
                  <div className={`p-3 bg-black/40 hover:bg-black/60 backdrop-blur-md border border-white/10 rounded-full transition-all group-hover:scale-110 ${
                    showComments ? 'text-indigo-400 bg-indigo-950/20 border-indigo-500/30' : 'text-white'
                  }`}>
                    <MessageCircle className="w-4.5 h-4.5" />
                  </div>
                  <span className="font-mono text-[10px] text-white font-bold drop-shadow">
                    {videos[activeVideoIndex].comments.length}
                  </span>
                </button>

                {/* Volume Mute Trigger */}
                <button
                  onClick={() => {
                    setIsMuted(!isMuted);
                    setShowMuteTooltip(false);
                  }}
                  className="p-3 bg-black/40 hover:bg-black/60 backdrop-blur-md border border-white/10 rounded-full text-white transition-all active:scale-95 hover:scale-105 focus:outline-none"
                  title={isMuted ? "Unmute sound" : "Mute sound"}
                >
                  {isMuted ? <VolumeX className="w-4.5 h-4.5 text-rose-400" /> : <Volume2 className="w-4.5 h-4.5 text-emerald-400" />}
                </button>

                {/* Quick Add a physical Video Reels button */}
                <button
                  onClick={() => {
                    setStoryType('video');
                    setShowCreatorModal(true);
                  }}
                  className="p-3 bg-neutral-900/90 hover:bg-neutral-850 border border-indigo-400/30 text-indigo-400 rounded-full transition-all active:scale-95 hover:scale-105 focus:outline-none"
                  title="Broadcast your cinematic loop"
                >
                  <UploadCloud className="w-4.5 h-4.5 stroke-[2.2px]" />
                </button>
              </div>

              {/* Swiping and sliding navigation controls (Overlay Arrows) */}
              <div className="absolute left-3.5 bottom-24 z-30 flex flex-col gap-2">
                <button
                  onClick={() => {
                    if (activeVideoIndex > 0) {
                      setActiveVideoIndex(activeVideoIndex - 1);
                    } else {
                      setActiveVideoIndex(videos.length - 1); // Loop to end
                    }
                  }}
                  className="p-2.5 bg-black/40 hover:bg-black/60 backdrop-blur-md border border-white/5 rounded-full text-white transition hover:-translate-y-0.5 active:scale-95 focus:outline-none"
                  title="Previous Video"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    if (activeVideoIndex < videos.length - 1) {
                      setActiveVideoIndex(activeVideoIndex + 1);
                    } else {
                      setActiveVideoIndex(0); // Loop to start
                    }
                  }}
                  className="p-2.5 bg-black/40 hover:bg-black/60 backdrop-blur-md border border-white/5 rounded-full text-white transition hover:translate-y-0.5 active:scale-95 focus:outline-none"
                  title="Next Video"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>

              {/* Video Title Card / Overlay metadata */}
              <div className="absolute bottom-4 left-4 right-14 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3.5 rounded-2xl border border-white/5 backdrop-blur-[1px] z-20 text-white flex flex-col gap-1 select-text">
                <div className="flex items-center gap-1.5">
                  <span className="font-display font-medium text-xs text-indigo-100 flex items-center gap-1 shadow-sm">
                    {videos[activeVideoIndex].name}
                    <span className="text-blue-400 text-[9px]">✓</span>
                  </span>
                  <span className="font-mono text-[8px] text-neutral-400">• {videos[activeVideoIndex].createdAt}</span>
                </div>
                <p className="font-sans text-[11px] leading-relaxed text-neutral-200 tracking-wide font-normal">
                  {videos[activeVideoIndex].caption}
                </p>
                <div className="flex items-center gap-1.5 mt-1 font-mono text-[8.5px] text-neutral-400 select-none">
                  <span className="bg-neutral-800/85 px-2 py-0.5 rounded text-neutral-300 font-semibold uppercase">{videos[activeVideoIndex].views} Views</span>
                  <span className="bg-indigo-900/70 border border-indigo-500/20 px-2 py-0.5 rounded text-indigo-300 font-bold uppercase animate-pulse flex items-center gap-0.5">
                    Swipe Up/Down ↕
                  </span>
                </div>
              </div>

              {/* Interactive side sliding overlay comments drawer inside the card */}
              <AnimatePresence>
                {showComments && (
                  <motion.div
                    initial={{ x: '100%' }}
                    animate={{ x: 0 }}
                    exit={{ x: '100%' }}
                    transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                    className="absolute inset-y-0 right-0 w-[280px] bg-neutral-900/98 backdrop-blur-xl border-l border-neutral-800 z-40 flex flex-col text-white"
                  >
                    <div className="p-3.5 border-b border-neutral-800 flex items-center justify-between">
                      <span className="font-display font-medium text-[10px] uppercase tracking-wider text-neutral-200">
                        Discussion ({videos[activeVideoIndex].comments.length})
                      </span>
                      <button
                        onClick={() => setShowComments(false)}
                        className="p-1 hover:bg-neutral-800 text-neutral-400 hover:text-white rounded-full transition"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Scrollable list of comments */}
                    <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3.5 scrollbar-none select-text">
                      {videos[activeVideoIndex].comments.length > 0 ? (
                        videos[activeVideoIndex].comments.map((comment) => (
                          <div key={comment.id} className="flex gap-2.5 items-start">
                            <img src={comment.avatar} alt="avatar" className="w-7 h-7 rounded-full object-cover border border-white/10" referrerPolicy="no-referrer" />
                            <div className="flex-1 flex flex-col bg-neutral-850 p-2.5 rounded-xl border border-neutral-800/60">
                              <div className="flex items-center justify-between">
                                <span className="font-sans text-[10px] font-bold text-neutral-200">{comment.name}</span>
                                <span className="font-mono text-[7px] text-neutral-500">{comment.createdAt}</span>
                              </div>
                              <p className="font-sans text-[10.5px] leading-relaxed text-neutral-300 mt-1">
                                {comment.content}
                              </p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center p-4 text-neutral-500">
                          <MessageCircle className="w-7 h-7 text-neutral-700 mb-2 stroke-[1.5px]" />
                          <span className="font-sans text-xs">No comments yet.</span>
                          <span className="font-sans text-[10px] text-neutral-600 mt-1">Share your thoughts with the creator!</span>
                        </div>
                      )}
                    </div>

                    {/* Enter Comment Input Footer */}
                    <form 
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleAddComment(activeVideoIndex, newCommentText);
                      }}
                      className="p-3 border-t border-neutral-850 bg-neutral-950 flex gap-1.5"
                    >
                      <input
                        type="text"
                        placeholder="Say something nice..."
                        value={newCommentText}
                        onChange={(e) => setNewCommentText(e.target.value)}
                        className="flex-1 bg-neutral-900 border border-neutral-800 focus:outline-none focus:border-neutral-700 text-xs px-2.5 py-2 rounded-xl text-white font-sans"
                      />
                      <button
                        type="submit"
                        disabled={!newCommentText.trim()}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white disabled:bg-neutral-850 disabled:text-neutral-500 px-3.5 rounded-xl font-bold text-[9px] uppercase tracking-wider transition-colors"
                      >
                        Post
                      </button>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Miniature progress line indicating loop state of current view */}
              <div className="absolute bottom-0 inset-x-0 h-1 bg-neutral-900 z-30">
                <div 
                  className="h-full bg-indigo-500 transition-all duration-300 animate-pulse"
                  style={{ width: '100%' }}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
