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
import SignInView from './components/SignInView';
import PostCard from './components/PostCard';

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
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [typingChats, setTypingChats] = useState<Record<string, boolean>>({});
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('bythex_dark_mode');
      return saved === 'true';
    } catch (e) {
      return false;
    }
  });

  const [activeStory, setActiveStory] = useState<Story | null>(null);
  const [isStoryModalOpen, setIsStoryModalOpen] = useState(false);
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

  const [stories, setStories] = useState<Story[]>([
    { id: 's1', user: MOCK_USERS.amelia_codes, image: 'https://i.pravatar.cc/150?u=amelia', createdAt: '1h ago' },
    { id: 's2', user: MOCK_USERS.ethan_flux, image: 'https://i.pravatar.cc/150?u=ethan', createdAt: '2h ago' },
    { id: 's3', user: MOCK_USERS.bythex_concierge, image: 'https://i.pravatar.cc/150?u=bythex', createdAt: '3h ago' },
  ]);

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

  const handleAddComment = (postId: string, content: string) => {
    const newComment: Comment = {
      id: `comment_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      postId,
      user: currentUser,
      content,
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

  const handlePublishPost = (content: string, image: string | undefined, video: string | undefined, tagsList: string[], isOnline?: boolean, broadcastInfo?: string) => {
    const newPost: Post = {
      id: `post_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      user: currentUser,
      content,
      image,
      video,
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
  const bookmarkedPosts = posts.filter((p) => p.isBookmarked);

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
              : 'max-w-7xl mx-auto'
          } grid grid-cols-1 md:grid-cols-12 min-h-screen transition-all duration-300`}>
            
            {/* Left Sidebar Navigation (col/width responsive) */}
            <div className={`hidden md:block transition-all duration-300 ${
              activeTab === 'messages' ? 'col-span-1' : 'col-span-3'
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
              />
            </div>

            {/* Center Main Viewport */}
            <main id="main-content-column" className={`col-span-12 ${
              activeTab === 'messages' ? 'md:col-span-11' : 'md:col-span-6'
            } bg-white flex flex-col min-h-screen transition-all duration-300`}>
              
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
                  onPublishPost={handlePublishPost}
                  activeFilterTag={activeFilterTag}
                  onClearFilter={() => setActiveFilterTag(null)}
                  onViewProfile={handleViewProfile}
                  onViewStory={setActiveStory}
                  onAddStory={handleAddStory}
                  onStartMessage={handleStartMessage}
                  onSharePhotoInDM={handleSharePhotoInDM}
                />
              )}

              {activeTab === 'explore' && (
                <ExploreView 
                  posts={posts}
                  creators={followSuggestions}
                  onLike={handleLike}
                  onRepost={handleRepost}
                  onBookmark={handleBookmark}
                  onAddComment={handleAddComment}
                  currentUser={currentUser}
                  onSelectHashtag={handleSelectHashtag}
                  onViewProfile={handleViewProfile}
                  onStartMessage={handleStartMessage}
                  onSharePhotoInDM={handleSharePhotoInDM}
                />
              )}

              {activeTab === 'notifications' && (
                <NotificationsView 
                  notifications={notifications}
                  onMarkAllAsRead={handleMarkAllNotificationsAsRead}
                />
              )}

              {activeTab === 'activity' && (
                <ActivityView 
                  interactions={activityLog}
                />
              )}

              {activeTab === 'messages' && (
                <MessagesView 
                  chats={chats}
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
                />
              )}

              {activeTab === 'bookmarks' && (
                <div id="bookmarks-view-root" className="flex flex-col flex-1 bg-neutral-50/20 max-h-screen overflow-y-auto min-h-screen pb-24">
                  <header className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-neutral-200 z-10 px-5 py-4 select-none">
                    <h1 className="font-display font-medium text-lg text-neutral-900 tracking-tight flex items-center gap-2">
                      <BookmarkIcon className="w-4 h-4 text-neutral-400" />
                      Saved Bookmarks
                    </h1>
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
                          currentUserImage={currentUser.avatar}
                          onViewProfile={handleViewProfile}
                          onStartMessage={handleStartMessage}
                          onSharePhotoInDM={handleSharePhotoInDM}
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
          <nav id="mobile-nav-bar" className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-md border-t border-neutral-200 z-30 flex items-center justify-around select-none px-2 shadow-lg">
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
    </div>
  );
}
