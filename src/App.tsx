/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { User, Post, Chat, Notification, ActiveTab, Comment, Message, Story, Interaction } from './types';
import { MOCK_USERS, INITIAL_POSTS, INITIAL_CHATS, INITIAL_NOTIFICATIONS, AUTO_REPLIES } from './data/mockData';
import Sidebar from './components/Sidebar';
import RightSidebar from './components/RightSidebar';
import FeedView from './components/FeedView';
import { AddStoryModal } from './components/AddStoryModal';
import { StoryViewer } from './components/StoryViewer';
import ExploreView from './components/ExploreView';
import MessagesView from './components/MessagesView';
import NotificationsView from './components/NotificationsView';
import ProfileView from './components/ProfileView';
import { ActivityView } from './components/ActivityView';
import AnalyticsView from './components/AnalyticsView';
import SignInView from './components/SignInView';
import PostCard from './components/PostCard';
import { WatchModal } from './components/WatchModal';
import { SettingsModal } from './components/SettingsModal';
import { MpesaBundlesModal } from './components/MpesaBundlesModal';
import { SendReceiveMoneyModal } from './components/SendReceiveMoneyModal';
import { AppLogo } from './components/AppLogo';
import { OfflineBanner } from './components/OfflineBanner';

import { 
  Home, 
  Search, 
  Bell, 
  Mail, 
  User as UserIcon, 
  Bookmark as BookmarkIcon,
  X,
  Sparkles,
  Heart
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Toast {
  id: string;
  message: string;
  type?: 'success' | 'alert' | 'heart';
}

export default function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
      // Auto pop buy bundles modal shortly after loading
      const hasAutoPopped = sessionStorage.getItem('bythex_auto_popped_bundles');
      if (!hasAutoPopped) {
        sessionStorage.setItem('bythex_auto_popped_bundles', 'true');
        setIsMpesaModalOpen(true);
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  // 1. Core State with robust LocalStorage loading
  const [currentUser, setCurrentUser] = useState<User>(() => {
    try {
      const saved = localStorage.getItem('bythex_user');
      if (saved && saved !== 'undefined' && saved !== 'null') {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object' && parsed.id) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Error parsing bythex_user:', e);
    }
    return MOCK_USERS.sami;
  });

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('bythex_logged_in');
      return saved === 'true';
    } catch (e) {
      return false;
    }
  });

  const [posts, setPosts] = useState<Post[]>(() => {
    try {
      const saved = localStorage.getItem('bythex_posts');
      if (saved && saved !== 'undefined' && saved !== 'null') {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error('Error parsing bythex_posts:', e);
    }
    return INITIAL_POSTS;
  });

  const [chats, setChats] = useState<Chat[]>(() => {
    try {
      const saved = localStorage.getItem('bythex_chats');
      if (saved && saved !== 'undefined' && saved !== 'null') {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error('Error parsing bythex_chats:', e);
    }
    return INITIAL_CHATS;
  });

  const [notifications, setNotifications] = useState<Notification[]>(() => {
    try {
      const saved = localStorage.getItem('bythex_notifications');
      if (saved && saved !== 'undefined' && saved !== 'null') {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error('Error parsing bythex_notifications:', e);
    }
    return INITIAL_NOTIFICATIONS;
  });

  const [followingIds, setFollowingIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('bythex_following');
      if (saved && saved !== 'undefined' && saved !== 'null') {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error('Error parsing bythex_following:', e);
    }
    return [MOCK_USERS.amelia_codes?.id, MOCK_USERS.bythex_concierge?.id].filter(Boolean) as string[];
  });

  const [selectedWatchPostId, setSelectedWatchPostId] = useState<string | null>(null);

  const handleWatchVideo = (post: Post) => {
    setSelectedWatchPostId(post.id);
    setActiveTab('watch');
  };

  const [activeTab, setActiveTab ] = useState<ActiveTab>(() => {
    try {
      const saved = localStorage.getItem('bythex_active_tab');
      return (saved as ActiveTab) || 'home';
    } catch (e) {
      return 'home';
    }
  });

  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [activeFilterTag, setActiveFilterTag] = useState<string | null>(null);
  const [bookmarkSearchQuery, setBookmarkSearchQuery] = useState('');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [typingChats, setTypingChats] = useState<Record<string, boolean>>({});
  const [blockedUserIds, setBlockedUserIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('bythex_blocked_users');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [];
  });

  useEffect(() => {
    localStorage.setItem('bythex_blocked_users', JSON.stringify(blockedUserIds));
  }, [blockedUserIds]);

  const handleBlockUser = (userId: string) => {
    if (!blockedUserIds.includes(userId)) {
      setBlockedUserIds(prev => [...prev, userId]);
      setChats(prev => prev.filter(c => c.user.id !== userId));
      triggerToast('User blocked successfully', 'success');
    }
  };

  const handleClearChat = (chatId: string) => {
    setChats(prev => prev.map(c => c.id === chatId ? { ...c, messages: [], unreadCount: 0 } : c));
  };
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('bythex_dark_mode');
      return saved === 'true';
    } catch (e) {
      return false;
    }
  });

  const [isFreeMode, setIsFreeMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('bythex_free_mode');
      return saved === 'true';
    } catch (e) {
      return false;
    }
  });

  const toggleFreeMode = () => {
    setIsFreeMode(prev => {
      const next = !prev;
      try {
        localStorage.setItem('bythex_free_mode', String(next));
      } catch (e) {}
      triggerToast(next ? '🎉 Free Mode Activated! Enjoy unlimited zero-rated browsing & streaming.' : 'Free Mode deactivated.', 'success');
      return next;
    });
  };

  const [activeStory, setActiveStory] = useState<Story | null>(null);
  const [isStoryModalOpen, setIsStoryModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isMpesaModalOpen, setIsMpesaModalOpen] = useState(false);
  const [isSendMoneyModalOpen, setIsSendMoneyModalOpen] = useState(false);
  const [selectedStoryFile, setSelectedStoryFile] = useState<File | null>(null);
  const [activityLog, setActivityLog] = useState<Interaction[]>([]);

  const logInteraction = (type: 'like' | 'repost', post: Post) => {
    const newInteraction: Interaction = {
      id: `int_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      type,
      post,
      createdAt: Date.now()
    };
    setActivityLog(prev => [newInteraction, ...prev]);
  };

  const handleNextStory = () => {
    if (!activeStory) return;
    const currentIndex = stories.findIndex(s => s.id === activeStory.id);
    const nextIndex = (currentIndex + 1) % stories.length;
    setActiveStory(stories[nextIndex]);
  };

  const handlePrevStory = () => {
    if (!activeStory) return;
    const currentIndex = stories.findIndex(s => s.id === activeStory.id);
    const prevIndex = (currentIndex - 1 + stories.length) % stories.length;
    setActiveStory(stories[prevIndex]);
  };

  const handleStoryComment = (storyId: string, content: string) => {
    setStories(prevStories => prevStories.map(story => {
      if (story.id === storyId) {
        return {
          ...story,
          comments: [...(story.comments || []), {
            id: `comment_${Date.now()}`,
            postId: storyId,
            user: currentUser,
            content,
            createdAt: new Date().toISOString(),
            likesCount: 0
          }]
        };
      }
      return story;
    }));
    // Also update activeStory if it's the one being commented on
    if (activeStory && activeStory.id === storyId) {
      setActiveStory(prev => prev ? {
        ...prev,
        comments: [...(prev.comments || []), {
          id: `comment_${Date.now()}`,
          postId: storyId,
          user: currentUser,
          content,
          createdAt: new Date().toISOString(),
          likesCount: 0
        }]
      } : null);
    }
  };

  const [stories, setStories] = useState<Story[]>(() => {
    try {
      const saved = localStorage.getItem('bythex_stories');
      if (saved && saved !== 'undefined' && saved !== 'null') {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [
      { id: 's1', user: MOCK_USERS.amelia_codes, image: 'https://i.pravatar.cc/150?u=amelia', createdAt: '1h ago' },
      { id: 's2', user: MOCK_USERS.ethan_flux, image: 'https://i.pravatar.cc/150?u=ethan', createdAt: '2h ago' },
      { id: 's3', user: MOCK_USERS.bythex_concierge, image: 'https://i.pravatar.cc/150?u=bythex', createdAt: '3h ago' },
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem('bythex_stories', JSON.stringify(stories));
    } catch (e) {}
  }, [stories]);

  const handleAddStory = (file: File) => {
    setSelectedStoryFile(file);
    setIsStoryModalOpen(true);
  };

  const handlePublishStory = (file: File, caption: string, trimStart?: number, trimEnd?: number, music?: string) => {
    const isVideo = file.type.startsWith('video/');
    const newStory: Story = {
      id: `s${Date.now()}`,
      user: currentUser,
      image: isVideo ? undefined : URL.createObjectURL(file),
      video: isVideo ? URL.createObjectURL(file) : undefined,
      caption,
      createdAt: 'Just now',
      trimStart,
      trimEnd,
      music
    };
    setStories(prev => [newStory, ...prev]);
    triggerToast('Added new story!', 'success');
  };

  useEffect(() => {
    localStorage.setItem('bythex_dark_mode', darkMode.toString());
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(prev => !prev);

  const playTypingSound = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const randomFreq = 900 + Math.random() * 300;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(randomFreq, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.025);
      
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.start(now);
      osc.stop(now + 0.03);
    } catch (e) {
      // Ignore audio errors
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        if (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Enter') {
          playTypingSound();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // 2. Synchronize States with LocalStorage
  useEffect(() => {
    localStorage.setItem('bythex_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('bythex_posts', JSON.stringify(posts));
  }, [posts]);

  useEffect(() => {
    localStorage.setItem('bythex_chats', JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    localStorage.setItem('bythex_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('bythex_following', JSON.stringify(followingIds));
  }, [followingIds]);

  useEffect(() => {
    localStorage.setItem('bythex_active_tab', activeTab);
  }, [activeTab]);

  // 3. Mini UI Toast popups generator
  const triggerToast = (message: string, type: Toast['type'] = 'success') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  };

  // 4. Core Social Feed Callbacks
  const handleLike = (postId: string) => {
    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id === postId) {
          const wasLiked = !!post.isLiked;
          const nextLiked = !wasLiked;
          
          if (nextLiked) {
            triggerToast('Added to your favorite thoughts index', 'heart');
            logInteraction('like', post);
            // Randomly trigger notification simulation
            if (post.user.username !== currentUser.username) {
              setTimeout(() => {
                triggerSimulationNotification(post.user, 'like', postId, post.content);
              }, 4000);
            }
          }
          
          return {
            ...post,
            isLiked: nextLiked,
            likesCount: wasLiked ? post.likesCount - 1 : post.likesCount + 1
          };
        }
        return post;
      })
    );
  };

  const handleRepost = (postId: string) => {
    const originalPost = posts.find((p) => p.id === postId);
    if (!originalPost) return;

    const isAlreadyReposted = originalPost.isReposted;

    if (isAlreadyReposted) {
      // Un-repost
      setPosts((prev) =>
        prev
          .filter((p) => !(p.originalAuthor && p.id.startsWith(`repost_${postId}`)))
          .map((p) => {
            if (p.id === postId) {
              return { ...p, isReposted: false, repostsCount: Math.max(0, p.repostsCount - 2) };
            }
            return p;
          })
      );
      triggerToast('Removed repost reference');
    } else {
      // Repost: Mark original as reposted, AND prepend a new repost instance in stream
      const newRepostPost: Post = {
        id: `repost_${postId}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
        user: currentUser,
        content: originalPost.content,
        image: originalPost.image,
        createdAt: 'Just now',
        likesCount: originalPost.likesCount,
        repostsCount: originalPost.repostsCount + 1,
        repliesCount: originalPost.repliesCount,
        tags: originalPost.tags,
        comments: originalPost.comments,
        originalAuthor: originalPost.originalAuthor || originalPost.user,
        isReposted: true,
        timestamp: Date.now()
      };

      setPosts((prev) =>
        prev.map((p) => {
          if (p.id === postId) {
            return { ...p, isReposted: true, repostsCount: p.repostsCount + 1 };
          }
          return p;
        })
      );

      setPosts((prev) => [newRepostPost, ...prev]);
      logInteraction('repost', originalPost);
      triggerToast('Broadcasted repost to your profile stream');

      // Bot follow back / mention
      if (originalPost.user.username !== currentUser.username) {
        setTimeout(() => {
          triggerSimulationNotification(originalPost.user, 'repost', originalPost.id, originalPost.content);
        }, 3600);
      }
    }
  };

  const handleBookmark = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const nextBookmarked = !p.isBookmarked;
          triggerToast(nextBookmarked ? 'Saved to Bookmarks folder' : 'Removed from Bookmarks');
          return { ...p, isBookmarked: nextBookmarked };
        }
        return p;
      })
    );
  };

  const handleAddBookmarkTag = (postId: string, tag: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const currentTags = p.bookmarkTags || [];
          if (currentTags.includes(tag)) return p;
          triggerToast(`Categorized bookmark into collection #${tag}`, 'success');
          return {
            ...p,
            bookmarkTags: [...currentTags, tag]
          };
        }
        return p;
      })
    );
  };

  const handleUpdatePost = (postId: string, content: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          return { ...p, content };
        }
        return p;
      })
    );
    triggerToast('Post updated successfully', 'success');
  };

  const handleBoostPost = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const newBoosted = !p.isBoosted;
          if (newBoosted) {
            triggerToast('🚀 Post boosted for $5.00! Going viral with +52,000 views & 15.4K likes.', 'success');
            return {
              ...p,
              isBoosted: true,
              likesCount: p.likesCount + 15400,
              repostsCount: p.repostsCount + 1200
            };
          } else {
            triggerToast('Post boost removed.', 'success');
            return { ...p, isBoosted: false };
          }
        }
        return p;
      })
    );
  };

  const handleSubscribeVerification = () => {
    setCurrentUser((prev) => ({
      ...prev,
      isVerified: true
    }));
    triggerToast('🎉 Verified! Subscription active with Blue Tick badge unlocked across all posts and comments.', 'success');
  };

  const handleAddComment = (postId: string, content: string, image?: string) => {
    const newComment: Comment = {
      id: `comment_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      postId,
      user: currentUser,
      content,
      image,
      createdAt: 'Just now',
      likesCount: 0
    };

    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id === postId) {
          // Check for auto-reply targets
          const isBotOriginal = Object.keys(AUTO_REPLIES).includes(post.user.username);
          if (isBotOriginal && post.user.username !== currentUser.username) {
            setTimeout(() => {
              triggerSimulationReply(postId, post.user);
            }, 1800);
          }

          return {
            ...post,
            repliesCount: post.repliesCount + 1,
            comments: [...post.comments, newComment]
          };
        }
        return post;
      })
    );

    triggerToast('Reply broadcasted on thread');
  };

  const handleSyncQueuedActions = useCallback((actions: any[]) => {
    actions.forEach(action => {
      if (action.type === 'PUBLISH_POST' && action.payload) {
        const { content, imageUrl, videoUrl, tags, broadcastInfo } = action.payload;
        handlePublishPost(content, imageUrl, videoUrl, tags || [], true, broadcastInfo);
      }
    });
  }, []);

  const handlePublishPost = (content: string, image: string | undefined, video: string | undefined, tagsList: string[], isOnline?: boolean, broadcastInfo?: string, music?: string, musicSync?: number) => {
    const newPost: Post = {
      id: `post_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      user: currentUser,
      content,
      image,
      video,
      music,
      musicSync,
      createdAt: 'Just now',
      likesCount: 0,
      repostsCount: 0,
      repliesCount: 0,
      tags: tagsList,
      comments: [],
      timestamp: Date.now(),
      isOnline: isOnline === undefined ? true : isOnline,
      broadcastInfo: broadcastInfo
    };

    setPosts((prev) => [newPost, ...prev]);
    if (isOnline === false) {
      triggerToast('Post draft archived locally inside sandbox Mode', 'success');
    } else {
      triggerToast('Post published as an Active Online Broadcast!', 'success');
    }

    // Check if user tagged any preseeded bot or generic hashtags
    const hasTagAmelia = content.includes('@amelia_codes') || tagsList.includes('design') || tagsList.includes('ui');
    const hasTagEthan = content.includes('@ethan_flux') || tagsList.includes('art') || tagsList.includes('generative');
    
    if (hasTagAmelia) {
      setTimeout(() => {
        triggerSimulationReply(newPost.id, MOCK_USERS.amelia_codes);
      }, 4500);
    } else if (hasTagEthan) {
      setTimeout(() => {
        triggerSimulationReply(newPost.id, MOCK_USERS.ethan_flux);
      }, 5000);
    } else {
      // General concierge response
      setTimeout(() => {
        triggerSimulationReply(newPost.id, MOCK_USERS.bythex_concierge);
      }, 6200);
    }
  };

  // 5. Direct messaging interactions
  const handleSendMessage = (chatId: string, content: string, image?: string) => {
    const newMessage: Message = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      senderId: currentUser.id,
      receiverId: chatId.replace('chat_', 'user_'),
      content,
      image,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isRead: true
    };

    setChats((prevChats) =>
      prevChats.map((chat) => {
        if (chat.id === chatId) {
          // Trigger automated DM responder delay
          const botUsername = chat.user.username;
          if (AUTO_REPLIES[botUsername]) {
            setTypingChats((prev) => ({ ...prev, [chatId]: true }));
            setTimeout(() => {
              triggerSimulationDMReply(chatId, chat.user);
              setTypingChats((prev) => ({ ...prev, [chatId]: false }));
            }, 1500);
          }

          return {
            ...chat,
            messages: [...chat.messages, newMessage]
          };
        }
        return chat;
      })
    );
  };

  const handleReactToStory = (user: User, emoji: string) => {
    const existingChat = chats.find((c) => c.user.id === user.id);
    let chatId = existingChat?.id;
    
    if (!chatId) {
      chatId = `chat_${user.id}_${Date.now()}`;
      const newChat: Chat = {
        id: chatId,
        user: user,
        messages: [],
        unreadCount: 0
      };
      setChats((prev) => [newChat, ...prev]);
    }
    
    handleSendMessage(chatId, emoji);
    triggerToast(`Reacted with ${emoji} to ${user.name}`);
  };

  const handleSharePhotoInDM = (recipientId: string, imageUrl: string, messageText: string) => {
    const targetUser = Object.values(MOCK_USERS).find((u) => u.id === recipientId);
    if (!targetUser) return;

    const newMessage: Message = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      senderId: currentUser.id,
      receiverId: targetUser.id,
      content: messageText || 'Sent a photo from stream',
      image: imageUrl,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isRead: true
    };

    const existingChat = chats.find((c) => c.user.id === targetUser.id);
    let chosenChatId = '';

    if (existingChat) {
      chosenChatId = existingChat.id;
      setChats((prevChats) =>
        prevChats.map((chat) => {
          if (chat.id === chosenChatId) {
            const botUsername = chat.user.username;
            if (AUTO_REPLIES[botUsername]) {
              setTypingChats((prev) => ({ ...prev, [chosenChatId]: true }));
              setTimeout(() => {
                triggerSimulationDMReply(chosenChatId, chat.user);
                setTypingChats((prev) => ({ ...prev, [chosenChatId]: false }));
              }, 1500);
            }
            return {
              ...chat,
              messages: [...chat.messages, newMessage]
            };
          }
          return chat;
        })
      );
    } else {
      chosenChatId = `chat_${targetUser.id}_${Date.now()}`;
      const newChat: Chat = {
        id: chosenChatId,
        user: targetUser,
        messages: [newMessage],
        unreadCount: 0
      };
      setChats((prev) => [newChat, ...prev]);

      const botUsername = targetUser.username;
      if (AUTO_REPLIES[botUsername]) {
        setTypingChats((prev) => ({ ...prev, [chosenChatId]: true }));
        setTimeout(() => {
          triggerSimulationDMReply(chosenChatId, targetUser);
          setTypingChats((prev) => ({ ...prev, [chosenChatId]: false }));
        }, 1500);
      }
    }

    setActiveChatId(chosenChatId);
    setActiveTab('messages');
    triggerToast(`Shared photo with @${targetUser.username}!`, 'success');
  };

  const handleStartMessage = (userOrId: string | User) => {
    const userId = typeof userOrId === 'string' ? userOrId : userOrId.id;
    let targetUser = typeof userOrId === 'object' ? userOrId : null;
    if (!targetUser) {
      targetUser = Object.values(MOCK_USERS).find((u) => u.id === userId) ||
                   posts.find((p) => p.user.id === userId)?.user ||
                   posts.find((p) => p.originalAuthor?.id === userId)?.originalAuthor ||
                   currentUser;
    }

    if (!targetUser) return;

    const existingChat = chats.find((c) => c.user.id === targetUser.id);
    if (existingChat) {
      setActiveChatId(existingChat.id);
    } else {
      const newChatId = `chat_${targetUser.id}_${Date.now()}`;
      const newChat: Chat = {
        id: newChatId,
        user: targetUser,
        messages: [],
        unreadCount: 0
      };
      setChats((prev) => [newChat, ...prev]);
      setActiveChatId(newChatId);
    }
    setActiveTab('messages');
  };

  const handleSignInSuccess = (user: User) => {
    setCurrentUser(user);
    setIsLoggedIn(true);
    localStorage.setItem('bythex_logged_in', 'true');
    triggerToast(`Welcome to bythex, @${user.username}!`, 'success');

    // Play welcome sound and speech synthesis saying "Welcome to bythex"
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const now = audioCtx.currentTime;
      [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0, now + idx * 0.08);
        gain.gain.linearRampToValueAtTime(0.15, now + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.6);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.7);
      });
    } catch (e) {
      console.error('Audio error:', e);
    }

    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance('Welcome to bythex');
        utterance.rate = 1.0;
        utterance.pitch = 1.1;
        utterance.volume = 1.0;
        window.speechSynthesis.speak(utterance);
      }
    } catch (e) {
      console.error('Speech error:', e);
    }

    // Auto pop buy bundles modal after sign in
    setTimeout(() => {
      setIsMpesaModalOpen(true);
    }, 1000);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('bythex_logged_in');
    triggerToast('Logged out of workspace safely.', 'alert');
  };

  // 6. User follow states toggler
  const handleToggleFollow = (userId: string) => {
    const targetUser = Object.values(MOCK_USERS).find((u) => u.id === userId);
    if (!targetUser) return;

    setFollowingIds((prev) => {
      const isFollowing = prev.includes(userId);
      let updated: string[];
      
      if (isFollowing) {
        updated = prev.filter((id) => id !== userId);
        triggerToast(`Unfollowed @${targetUser.username}`);
      } else {
        updated = [...prev, userId];
        triggerToast(`Following @${targetUser.username}`, 'success');
        
        // Follow trigger notification
        setTimeout(() => {
          triggerSimulationNotification(targetUser, 'follow');
        }, 3000);
      }
      return updated;
    });
  };

  // 7. Profile Updates
  const handleUpdateUser = (updatedUser: User) => {
    setCurrentUser(updatedUser);
    try {
      localStorage.setItem('bythex_user', JSON.stringify(updatedUser));
    } catch (e) {
      console.error('Error saving updated user:', e);
    }
    
    // Propagate the profile updates to any broadcast posts made by this user in state
    setPosts((prev) =>
      prev.map((p) => {
        if (!p) return p;
        const updatedPost = { ...p };
        if (p.user?.id === updatedUser.id) {
          updatedPost.user = { ...p.user, ...updatedUser };
        }
        if (p.originalAuthor?.id === updatedUser.id) {
          updatedPost.originalAuthor = { ...p.originalAuthor, ...updatedUser };
        }
        return updatedPost;
      })
    );

    // Propagate the profile updates to active DM chat lists to sync avatars
    setChats((prev) =>
      prev.map((c) => {
        if (c && c.user && c.user.id === updatedUser.id) {
          return { ...c, user: { ...c.user, ...updatedUser } };
        }
        return c;
      })
    );

    triggerToast('Profile dynamics committed successfully', 'success');
  };

  const handleRemoveMessagePhoto = (chatId: string, messageId: string) => {
    setChats((prevChats) =>
      prevChats.map((chat) => {
        if (chat.id === chatId) {
          return {
            ...chat,
            messages: chat.messages.map((m) => {
              if (m.id === messageId) {
                return { ...m, image: undefined };
              }
              return m;
            })
          };
        }
        return chat;
      })
    );
    triggerToast('Shared attachment removed instantly', 'success');
  };

  // 8. Mark notification lists as read
  const handleMarkAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    triggerToast('Cleared all system alert markers');
  };

  // 9. Interactive Bot Generation Automation
  const triggerSimulationReply = (postId: string, botUser: User) => {
    // Select random pre-seeded response
    const pool = AUTO_REPLIES[botUser.username] || ['Very clean setup!'];
    const textReply = pool[Math.floor(Math.random() * pool.length)];

    const simComment: Comment = {
      id: `comment_sim_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      postId,
      user: botUser,
      content: textReply,
      createdAt: '1m ago',
      likesCount: Math.floor(Math.random() * 8)
    };

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          return {
            ...p,
            repliesCount: p.repliesCount + 1,
            comments: [...p.comments, simComment]
          };
        }
        return p;
      })
    );

    // Also push a live notification if the creator is the user
    triggerSimulationNotification(botUser, 'reply', postId, textReply);
  };

  const triggerSimulationDMReply = (chatId: string, botUser: User) => {
    const pool = AUTO_REPLIES[botUser.username] || ['I completely agree with this architecture setup.'];
    const textReply = pool[Math.floor(Math.random() * pool.length)];

    const simMsg: Message = {
      id: `msg_sim_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      senderId: botUser.id,
      receiverId: currentUser.id,
      content: textReply,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isRead: false
    };

    setChats((prevChats) =>
      prevChats.map((chat) => {
        if (chat.id === chatId) {
          return {
            ...chat,
            unreadCount: activeChatId === chatId ? 0 : chat.unreadCount + 1,
            messages: [...chat.messages, simMsg]
          };
        }
        return chat;
      })
    );

    triggerToast(`New secure message from @${botUser.username}`, 'alert');
  };

  const triggerSimulationNotification = (
    fromUser: User,
    type: Notification['type'],
    postId?: string,
    postText?: string
  ) => {
    const newNotif: Notification = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      type,
      fromUser,
      targetPostId: postId,
      targetPostContent: postText,
      createdAt: 'Just now',
      isRead: false
    };

    setNotifications((prev) => [newNotif, ...prev]);
  };

  const handleSimulateNewMessage = () => {
    const creators = [MOCK_USERS.amelia_codes, MOCK_USERS.ethan_flux, MOCK_USERS.bythex_concierge];
    const randomCreator = creators[Math.floor(Math.random() * creators.length)];
    const chat = chats.find(c => c.user.username === randomCreator.username) || chats[0];
    if (chat) {
      triggerSimulationDMReply(chat.id, randomCreator);
      triggerSimulationNotification(randomCreator, 'reply', undefined, 'Sent you a direct secure message');
    }
  };

  const handleSimulateNewVideo = () => {
    const creators = [MOCK_USERS.amelia_codes, MOCK_USERS.ethan_flux, MOCK_USERS.bythex_concierge];
    const randomCreator = creators[Math.floor(Math.random() * creators.length)];
    const videoTitles = [
      '🚀 Building Real-Time AI Agents in TypeScript with Gemini',
      '🌟 Mastering React 19 & Tailwind CSS Architecture',
      '💎 Full-Stack Web3 & Cloud Run Deployment Masterclass',
      '🔥 Live Coding: High-Frequency Trading Interface & Charts'
    ];
    const randomTitle = videoTitles[Math.floor(Math.random() * videoTitles.length)];
    const sampleVideos = [
      'https://assets.mixkit.co/videos/preview/mixkit-digital-animation-of-screens-and-code-31932-large.mp4',
      'https://assets.mixkit.co/videos/preview/mixkit-hands-typing-on-a-laptop-keyboard-42861-large.mp4',
      'https://assets.mixkit.co/videos/preview/mixkit-code-lines-scrolling-on-a-computer-screen-31930-large.mp4'
    ];
    const randomVideo = sampleVideos[Math.floor(Math.random() * sampleVideos.length)];

    const newVideoPost: Post = {
      id: `sim_vid_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      user: randomCreator,
      content: randomTitle,
      video: randomVideo,
      createdAt: 'Just now',
      likesCount: Math.floor(Math.random() * 45) + 5,
      repostsCount: Math.floor(Math.random() * 12),
      repliesCount: Math.floor(Math.random() * 8),
      tags: ['#AI', '#TypeScript', '#DevLive'],
      comments: [],
      timestamp: Date.now()
    };

    setPosts(prev => [newVideoPost, ...prev]);
    triggerSimulationNotification(randomCreator, 'mention', newVideoPost.id, randomTitle);
    triggerToast(`🎥 New video published by @${randomCreator.username}: "${randomTitle}"`, 'success');
  };

  // Periodic background simulation for new messages and new videos
  useEffect(() => {
    const interval = setInterval(() => {
      const isVideo = Math.random() > 0.5;
      if (isVideo) {
        handleSimulateNewVideo();
      } else {
        handleSimulateNewMessage();
      }
    }, 55000); // Every 55 seconds
    return () => clearInterval(interval);
  }, [chats, posts]);

  // Track who is being viewed in the profile tab
  const [profileUserId, setProfileUserId] = useState<string | null>(() => {
    return localStorage.getItem('bythex_profile_user_id') || null;
  });

  useEffect(() => {
    if (profileUserId) {
      localStorage.setItem('bythex_profile_user_id', profileUserId);
    } else {
      localStorage.removeItem('bythex_profile_user_id');
    }
  }, [profileUserId]);

  const handleViewProfile = (userId: string) => {
    setProfileUserId(userId);
    setActiveTab('profile');
  };

  // Find viewed user object
  const viewedUser = (() => {
    if (!currentUser) return MOCK_USERS.sami;
    if (!profileUserId || profileUserId === currentUser.id) return currentUser;
    // Check in MOCK_USERS
    const mockUser = Object.values(MOCK_USERS).find((u) => u?.id === profileUserId);
    if (mockUser) return mockUser;
    // Check in posts
    const postUser = posts.find((p) => p?.user?.id === profileUserId || p?.originalAuthor?.id === profileUserId);
    if (postUser) return postUser.originalAuthor?.id === profileUserId ? (postUser.originalAuthor || MOCK_USERS.sami) : (postUser.user || MOCK_USERS.sami);
    return currentUser;
  })();

  // Filter bookmarks list
  const bookmarkedPosts = posts.filter((p) => {
    if (!p.isBookmarked) return false;
    if (!bookmarkSearchQuery.trim()) return true;
    const query = bookmarkSearchQuery.toLowerCase().trim();
    const contentMatch = p.content.toLowerCase().includes(query);
    const tagsMatch = p.tags?.some(t => t.toLowerCase().includes(query));
    const bookmarkTagsMatch = p.bookmarkTags?.some(bt => bt.toLowerCase().includes(query));
    const authorMatch = p.user.name.toLowerCase().includes(query) || p.user.username.toLowerCase().includes(query);
    return contentMatch || tagsMatch || bookmarkTagsMatch || authorMatch;
  });

  // Filter my posts (posts made by the profile user)
  const myPosts = posts.filter((p) => p?.user?.id === viewedUser?.id);

  // Suggestions for right sidebar
  const followSuggestions = Object.values(MOCK_USERS).filter(
    (u) => u?.id && currentUser?.id && u.id !== currentUser.id
  );

  const trendingTags = ['design', 'minimalism', 'art', 'bythex'];

  const unreadMessagesCount = chats.reduce((acc, c) => acc + c.unreadCount, 0);
  const unreadNotificationsCount = notifications.filter((n) => !n.isRead).length;

  const handleSelectHashtag = (tag: string) => {
    setActiveFilterTag(tag);
    setActiveTab('home');
  };

  return (
    <div id="bythex-application" className="min-h-screen bg-neutral-50/40 text-neutral-900 font-sans pb-12 overflow-x-hidden">
      {isLoading ? (
        <div className="fixed inset-0 bg-gradient-to-br from-indigo-950 via-purple-950 to-neutral-950 flex flex-col items-center justify-center z-50 select-none">
          <div className="flex flex-col items-center gap-6 animate-fade-in">
            <div className="relative p-6 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl flex items-center justify-center">
              <AppLogo variant="full" size="lg" />
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span className="w-2.5 h-2.5 bg-pink-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
              <span className="w-2.5 h-2.5 bg-purple-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
              <span className="w-2.5 h-2.5 bg-teal-400 rounded-full animate-bounce" />
            </div>
            <div className="font-mono text-[11px] text-neutral-400 tracking-wider uppercase flex items-center gap-1.5 mt-1">
              powered by <span className="text-pink-400 font-bold">samiel</span>
            </div>
            <span className="font-mono text-xs text-neutral-300 tracking-widest uppercase mt-1">Opening Bythex...</span>
          </div>
        </div>
      ) : (
        <>
          {activeStory && (
        <StoryViewer 
          story={activeStory} 
          onClose={() => setActiveStory(null)} 
          onNext={handleNextStory}
          onPrev={handlePrevStory}
          onReact={handleReactToStory}
        />
      )}

      {isStoryModalOpen && selectedStoryFile && (
        <AddStoryModal
          imageFile={selectedStoryFile}
          onClose={() => setIsStoryModalOpen(false)}
          onPublish={handlePublishStory}
        />
      )}
      
      {/* Dynamic Toast Popups Portal */}
      <div id="toast-portal" className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, scale: 0.93, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -10 }}
              className="bg-neutral-950 text-white border border-neutral-800 rounded-xl py-3 px-4.5 shadow-xl flex items-center justify-between gap-3 text-xs md:text-sm"
            >
              <div className="flex items-center gap-2">
                {toast.type === 'heart' ? (
                  <Heart className="w-4 h-4 text-red-500 fill-red-500" />
                ) : (
                  <div className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                )}
                <span className="font-mono tracking-tight">{toast.message}</span>
              </div>
              <button 
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                className="text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {!isLoggedIn ? (
        <SignInView onSignInSuccess={handleSignInSuccess} />
      ) : (
        <>
          {/* Main Core Layout Grid */}
          <div id="view-layout-grid" className={`${
            activeTab === 'messages' 
              ? 'w-full max-w-none px-0' 
              : 'max-w-[1400px] mx-auto px-2'
          } grid grid-cols-1 md:grid-cols-12 min-h-screen transition-all duration-300`}>
            
            {/* Left Sidebar Navigation (col/width responsive) */}
            <div className={`hidden md:block transition-all duration-300 ${
              activeTab === 'messages' ? 'col-span-1' : 'col-span-2'
            }`}>
              <Sidebar 
                activeTab={activeTab}
                setActiveTab={(tab) => {
                  setActiveTab(tab);
                  if (tab === 'profile') {
                    setProfileUserId(null);
                  }
                }}
                currentUser={currentUser}
                unreadMessagesCount={unreadMessagesCount}
                unreadNotificationsCount={unreadNotificationsCount}
                darkMode={darkMode}
                toggleDarkMode={toggleDarkMode}
                onLogout={handleLogout}
                isCompact={activeTab === 'messages'}
                onOpenSettings={() => setIsSettingsOpen(true)}
                onOpenMpesaBundles={() => setIsMpesaModalOpen(true)}
                onOpenSendMoney={() => setIsSendMoneyModalOpen(true)}
                isFreeMode={isFreeMode}
                onToggleFreeMode={toggleFreeMode}
              />
            </div>

            {/* Center Main Viewport */}
            <main id="main-content-column" className={`col-span-12 ${
              activeTab === 'messages' ? 'md:col-span-11' : 'md:col-span-7'
            } bg-white flex flex-col min-h-screen transition-all duration-300`}>
              
              <OfflineBanner onSyncQueuedActions={handleSyncQueuedActions} triggerToast={triggerToast} />

              {/* Active Navigation Render */}
              {activeTab === 'home' && (
                <FeedView 
                  posts={posts}
                  stories={stories}
                  currentUser={currentUser}
                  followingIds={followingIds}
                  onLike={handleLike}
                  onRepost={handleRepost}
                  onBookmark={handleBookmark}
                  onAddComment={handleAddComment}
                  onUpdatePost={handleUpdatePost}
                  onPublishPost={handlePublishPost}
                  activeFilterTag={activeFilterTag}
                  onClearFilter={() => setActiveFilterTag(null)}
                  onViewProfile={handleViewProfile}
                  onViewStory={setActiveStory}
                  onAddStory={handleAddStory}
                  onStartMessage={handleStartMessage}
                  onSharePhotoInDM={handleSharePhotoInDM}
                  onOpenSettings={() => setIsSettingsOpen(true)}
                  onOpenMpesaBundles={() => setIsMpesaModalOpen(true)}
                  onToggleFollow={handleToggleFollow}
                  triggerToast={triggerToast}
                  onWatch={handleWatchVideo}
                  onBoostPost={handleBoostPost}
                  darkMode={darkMode}
                  toggleDarkMode={toggleDarkMode}
                />
              )}

              {activeTab === 'watch' && (
                <>
                  <FeedView 
                    posts={posts}
                    stories={stories}
                    currentUser={currentUser}
                    followingIds={followingIds}
                    onLike={handleLike}
                    onRepost={handleRepost}
                    onBookmark={handleBookmark}
                    onAddComment={handleAddComment}
                    onUpdatePost={handleUpdatePost}
                    onPublishPost={handlePublishPost}
                    activeFilterTag={activeFilterTag}
                    onClearFilter={() => setActiveFilterTag(null)}
                    onViewProfile={handleViewProfile}
                    onViewStory={setActiveStory}
                    onAddStory={handleAddStory}
                    onStartMessage={handleStartMessage}
                    onSharePhotoInDM={handleSharePhotoInDM}
                    onOpenSettings={() => setIsSettingsOpen(true)}
                    onOpenMpesaBundles={() => setIsMpesaModalOpen(true)}
                    onToggleFollow={handleToggleFollow}
                    triggerToast={triggerToast}
                    onWatch={handleWatchVideo}
                    onBoostPost={handleBoostPost}
                    darkMode={darkMode}
                    toggleDarkMode={toggleDarkMode}
                  />
                  <WatchModal
                    posts={posts}
                    currentUser={currentUser}
                    initialPostId={selectedWatchPostId || undefined}
                    onClose={() => {
                      setSelectedWatchPostId(null);
                      setActiveTab('home');
                    }}
                    onLike={handleLike}
                    onRepost={handleRepost}
                    onAddComment={handleAddComment}
                    onViewProfile={handleViewProfile}
                    triggerToast={triggerToast}
                  />
                </>
              )}

              {activeTab === 'explore' && (
                <ExploreView 
                  posts={posts}
                  creators={followSuggestions}
                  onLike={handleLike}
                  onRepost={handleRepost}
                  onBookmark={handleBookmark}
                  onAddComment={handleAddComment}
                  onUpdatePost={handleUpdatePost}
                  currentUser={currentUser}
                  onSelectHashtag={handleSelectHashtag}
                  onViewProfile={handleViewProfile}
                  onStartMessage={handleStartMessage}
                  onSharePhotoInDM={handleSharePhotoInDM}
                  onWatch={handleWatchVideo}
                  onBoostPost={handleBoostPost}
                />
              )}

              {activeTab === 'notifications' && (
                <NotificationsView 
                  notifications={notifications}
                  onMarkAllAsRead={handleMarkAllNotificationsAsRead}
                  onSimulateNewMessage={handleSimulateNewMessage}
                  onSimulateNewVideo={handleSimulateNewVideo}
                />
              )}

              {activeTab === 'activity' && (
                <ActivityView 
                  interactions={activityLog}
                />
              )}

              {activeTab === 'analytics' && (
                <AnalyticsView 
                  posts={posts}
                  currentUser={currentUser}
                />
              )}

              {activeTab === 'messages' && (
                <MessagesView 
                  chats={chats.filter(c => !blockedUserIds.includes(c.user.id))}
                  activeChatId={activeChatId}
                  setActiveChatId={(id) => {
                    setActiveChatId(id);
                    // Mark messages in active rooms as read
                    if (id) {
                      setChats(prev => prev.map(c => c.id === id ? { ...c, unreadCount: 0 } : c));
                    }
                  }}
                  onSendMessage={handleSendMessage}
                  currentUser={currentUser}
                  onStartNewChat={handleStartMessage}
                  typingChats={typingChats}
                  onExitMessages={() => setActiveTab('home')}
                  onRemoveMessagePhoto={handleRemoveMessagePhoto}
                  onBlockUser={handleBlockUser}
                  onClearChat={handleClearChat}
                  triggerToast={triggerToast}
                  onOpenSettings={() => setIsSettingsOpen(true)}
                />
              )}

              {activeTab === 'bookmarks' && (
                <div id="bookmarks-view-root" className="flex flex-col flex-1 bg-neutral-50/20 max-h-screen overflow-y-auto min-h-screen pb-24">
                  <header className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-neutral-200 z-10 px-5 py-4 select-none flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <h1 className="font-display font-medium text-lg text-neutral-900 tracking-tight flex items-center gap-2">
                        <BookmarkIcon className="w-4 h-4 text-neutral-400" />
                        Saved Bookmarks
                      </h1>
                      <span className="text-xs font-mono text-neutral-400 bg-neutral-100 px-2 py-0.5 rounded-full">
                        {bookmarkedPosts.length} saved
                      </span>
                    </div>
                    {/* Search input for bookmarks */}
                    <div className="relative">
                      <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={bookmarkSearchQuery}
                        onChange={(e) => setBookmarkSearchQuery(e.target.value)}
                        placeholder="Search bookmarks by text content or assigned custom tags..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50/60 text-xs font-sans text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white transition-all shadow-xs"
                      />
                      {bookmarkSearchQuery && (
                        <button
                          onClick={() => setBookmarkSearchQuery('')}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-neutral-400 hover:text-neutral-600 bg-neutral-200/60 hover:bg-neutral-200 px-2 py-0.5 rounded transition-colors cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </header>
                  <div className="p-4 md:p-5 flex flex-col gap-1">
                    {bookmarkedPosts.length > 0 ? (
                      bookmarkedPosts.map((post) => (
                        <PostCard
                          key={post.id}
                          post={post}
                          onLike={handleLike}
                          onRepost={handleRepost}
                          onBookmark={handleBookmark}
                          onAddComment={handleAddComment}
                          currentUser={currentUser}
                          onUpdatePost={handleUpdatePost}
                          currentUserImage={currentUser.avatar}
                          onViewProfile={handleViewProfile}
                          onStartMessage={handleStartMessage}
                          onSharePhotoInDM={handleSharePhotoInDM}
                          isBookmarkedView={true}
                          onShare={() => triggerToast('Post permalink copied to clipboard!', 'success')}
                          onAddBookmarkTag={handleAddBookmarkTag}
                        />
                      ))
                    ) : (
                      <div className="text-center py-16 bg-white border border-neutral-200 rounded-2xl select-none">
                        <span className="text-2xl">🔖</span>
                        <p className="font-display font-medium text-neutral-600 mt-2">Saved posts live here</p>
                        <p className="font-sans text-xs text-neutral-400 mt-1">Bookmark high quality posts to revisit or index them safely.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'profile' && (
                <ProfileView 
                  currentUser={currentUser}
                  profileUser={viewedUser}
                  onUpdateUser={handleUpdateUser}
                  myPosts={myPosts}
                  onLike={handleLike}
                  onRepost={handleRepost}
                  onBookmark={handleBookmark}
                  onAddComment={handleAddComment}
                  onUpdatePost={handleUpdatePost}
                  onPublishPost={handlePublishPost}
                  isFollowing={followingIds.includes(viewedUser.id)}
                  onToggleFollow={(userId) => {
                    if (followingIds.includes(userId)) {
                      setFollowingIds((prev) => prev.filter((id) => id !== userId));
                      triggerToast(`Stopped following @${viewedUser.username}`);
                    } else {
                      setFollowingIds((prev) => [...prev, userId]);
                      triggerToast(`Now following @${viewedUser.username}`);
                    }
                  }}
                  onStartMessage={handleStartMessage}
                  onLogout={handleLogout}
                  onSharePhotoInDM={handleSharePhotoInDM}
                  onTriggerToast={triggerToast}
                  onSubscribeVerification={handleSubscribeVerification}
                  onOpenMpesaBundles={() => setIsMpesaModalOpen(true)}
                />
              )}

            </main>

            {/* Right Sidebar Widget Dashboard (col span 3) - Visible on medium screens and up */}
            {activeTab !== 'messages' && (
              <div className="hidden md:block col-span-3">
                <RightSidebar 
                  suggestions={followSuggestions}
                  followingIds={followingIds}
                  onToggleFollow={handleToggleFollow}
                  trendingTags={trendingTags}
                  onTagClick={handleSelectHashtag}
                  activeFilterTag={activeFilterTag}
                  onClearFilter={() => setActiveFilterTag(null)}
                  onViewProfile={handleViewProfile}
                />
              </div>
            )}

          </div>

          {/* Navigation Bar for mobile layouts */}
          <nav id="mobile-nav-bar" className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-md z-30 flex items-center justify-around select-none px-2 shadow-lg">
            <button 
              id="btn-mobile-home"
              onClick={() => setActiveTab('home')}
              className={`flex flex-col items-center justify-center p-2.5 rounded-xl transition-colors ${
                activeTab === 'home' ? 'text-black' : 'text-neutral-400 hover:text-neutral-600'
              }`}
            >
              <Home className="w-5.5 h-5.5" />
              <span className="text-[9px] font-sans mt-0.5 tracking-tight">Home</span>
            </button>

            <button 
              id="btn-mobile-explore"
              onClick={() => setActiveTab('explore')}
              className={`flex flex-col items-center justify-center p-2.5 rounded-xl transition-colors ${
                activeTab === 'explore' ? 'text-black' : 'text-neutral-400 hover:text-neutral-600'
              }`}
            >
              <Search className="w-5.5 h-5.5" />
              <span className="text-[9px] font-sans mt-0.5 tracking-tight">Explore</span>
            </button>

            <button 
              id="btn-mobile-alerts"
              onClick={() => setActiveTab('notifications')}
              className={`flex flex-col items-center justify-center p-2.5 rounded-xl transition-colors relative ${
                activeTab === 'notifications' ? 'text-black' : 'text-neutral-400 hover:text-neutral-600'
              }`}
            >
              <Bell className="w-5.5 h-5.5" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-black rounded-full" />
              )}
              <span className="text-[9px] font-sans mt-0.5 tracking-tight">Alerts</span>
            </button>

            <button 
              id="btn-mobile-messages"
              onClick={() => setActiveTab('messages')}
              className={`flex flex-col items-center justify-center p-2.5 rounded-xl transition-colors relative ${
                activeTab === 'messages' ? 'text-black' : 'text-neutral-400 hover:text-neutral-600'
              }`}
            >
              <Mail className="w-5.5 h-5.5" />
              {unreadMessagesCount > 0 && (
                <span className="absolute top-2 right-2.5 w-2 h-2 bg-black rounded-full" />
              )}
              <span className="text-[9px] font-sans mt-0.5 tracking-tight">Messages</span>
            </button>

            <button 
              id="btn-mobile-profile"
              onClick={() => {
                setActiveTab('profile');
                setProfileUserId(null);
              }}
              className={`flex flex-col items-center justify-center p-2.5 rounded-xl transition-colors ${
                activeTab === 'profile' ? 'text-black' : 'text-neutral-400 hover:text-neutral-600'
              }`}
            >
              <UserIcon className="w-5.5 h-5.5" />
              <span className="text-[9px] font-sans mt-0.5 tracking-tight">Profile</span>
            </button>
          </nav>
        </>
      )}

      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        currentUser={currentUser}
        triggerToast={triggerToast}
        onLogout={handleLogout}
      />

      <MpesaBundlesModal 
        isOpen={isMpesaModalOpen}
        onClose={() => setIsMpesaModalOpen(false)}
        currentUser={currentUser}
        triggerToast={triggerToast}
      />

      <SendReceiveMoneyModal
        isOpen={isSendMoneyModalOpen}
        onClose={() => setIsSendMoneyModalOpen(false)}
        currentUser={currentUser}
        triggerToast={triggerToast}
      />
        </>
      )}
    </div>
  );
}
