/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Chat, User, Message } from '../types';
import { Send, CheckCircle2, MessageSquare, Clock, Zap, Image as ImageIcon, Camera, X, Paperclip, Sparkles, Search, UserPlus, ArrowLeft, Settings, Ban, Trash2, BellOff, Wand2 } from 'lucide-react';
import { MOCK_USERS } from '../data/mockData';

interface MessagesViewProps {
  chats: Chat[];
  activeChatId: string | null;
  setActiveChatId: (id: string | null) => void;
  onSendMessage: (chatId: string, content: string, image?: string) => void;
  currentUser: User;
  onStartNewChat: (user: User) => void;
  typingChats?: Record<string, boolean>;
  onExitMessages?: () => void;
  onRemoveMessagePhoto?: (chatId: string, messageId: string) => void;
  onBlockUser?: (userId: string) => void;
  onClearChat?: (chatId: string) => void;
  triggerToast?: (message: string, type: 'success' | 'heart') => void;
  onOpenSettings?: () => void;
}

const CHAT_IMAGE_PRESETS = [
  { url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80', label: 'Geometric' },
  { url: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=600&q=80', label: 'Monochrome shadow' },
  { url: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80', label: 'Floral illustration' },
  { url: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=600&q=80', label: 'Abstract wave' },
  { url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80', label: 'Quiet Shore' }
];

export default function MessagesView({
  chats,
  activeChatId,
  setActiveChatId,
  onSendMessage,
  currentUser,
  onStartNewChat,
  typingChats = {},
  onExitMessages,
  onRemoveMessagePhoto,
  onBlockUser,
  onClearChat,
  triggerToast,
  onOpenSettings
}: MessagesViewProps) {
  const [typedText, setTypedText] = useState('');
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [showPhotoSelector, setShowPhotoSelector] = useState(false);
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewChatPanel, setShowNewChatPanel] = useState(false);
  const [showChatSettings, setShowChatSettings] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showAiMenu, setShowAiMenu] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  
  // AI Image generation states
  const [showAiImageModal, setShowAiImageModal] = useState(false);
  const [aiImagePrompt, setAiImagePrompt] = useState('');
  const [aiImageGenerating, setAiImageGenerating] = useState(false);
  const [generatedAiImageUrl, setGeneratedAiImageUrl] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeChat = chats.find(chat => chat.id === activeChatId) || null;

  const handleAiAssist = async (aiPrompt: string) => {
    setShowAiMenu(false);
    setIsAiLoading(true);
    try {
      const context = activeChat?.messages.slice(-5).map(m => `${m.senderId === currentUser.id ? 'You' : activeChat.user.name}: ${m.content}`).join('\n') || '';
      const res = await fetch('/api/ai/message-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt, context })
      });
      const data = await res.json();
      if (data.reply) {
        setTypedText(data.reply);
      }
    } catch (e) {
      console.error(e);
      setTypedText("That sounds fantastic! Let's connect soon.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleGenerateAiImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiImagePrompt.trim()) return;
    setAiImageGenerating(true);
    try {
      const res = await fetch('/api/ai/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiImagePrompt })
      });
      const data = await res.json();
      if (data.imageUrl) {
        setGeneratedAiImageUrl(data.imageUrl);
      }
    } catch (e) {
      console.error(e);
      setGeneratedAiImageUrl('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80');
    } finally {
      setAiImageGenerating(false);
    }
  };

  // Auto Scroll to the bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages.length, activeChatId, activeChat ? typingChats[activeChat.id] : false]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!typedText.trim() && !attachedImage) || !activeChatId) return;
    onSendMessage(activeChatId, typedText.trim(), attachedImage || undefined);
    setTypedText('');
    setAttachedImage(null);
    setShowPhotoSelector(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachedImage(reader.result as string);
        setShowPhotoSelector(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCustomUrlSubmit = (e: React.MouseEvent) => {
    e.preventDefault();
    if (customImageUrl.trim()) {
      setAttachedImage(customImageUrl.trim());
      setCustomImageUrl('');
      setShowPhotoSelector(false);
    }
  };

  return (
    <div id="messages-view-root" className="grid grid-cols-12 flex-1 max-h-screen min-h-screen bg-white">
      {/* 1. Chats Directory List (Col span 5) */}
      <div className={`col-span-12 md:col-span-5 h-screen overflow-y-auto flex flex-col bg-white ${
        activeChatId ? 'hidden md:flex' : 'flex'
      }`}>
        <header className="px-4 py-4 sticky top-0 bg-white/95 backdrop-blur-md z-10 select-none">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {/* Back / Exit Arrow Button to exit messaging completely */}
              {onExitMessages && (
                <button
                  id="btn-exit-messages"
                  type="button"
                  onClick={onExitMessages}
                  className="p-1 px-1.5 -ml-1 rounded-xl hover:bg-neutral-100 text-neutral-500 hover:text-black transition-colors flex items-center justify-center gap-1 cursor-pointer mr-0.5"
                  title="Exit Messages"
                >
                  <ArrowLeft className="w-5 h-5 text-neutral-600" />
                </button>
              )}
              {/* Mobile Logo on top-left of viewport */}
              <div 
                className="md:hidden flex items-center gap-1.5 cursor-pointer group" 
                onClick={() => {
                  // Scroll directory list to top on mobile
                  const el = document.getElementById('chats-preview-list');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                title="Scroll to top"
              >
                <div className="relative w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center font-mono font-black text-sm tracking-tighter shadow-sm overflow-hidden">
                  <span className="z-10 relative text-xs">X</span>
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-neutral-800 via-neutral-950 to-neutral-950 opacity-100" />
                  <div className="absolute inset-[1px] rounded-[7px] border border-white/20 pointer-events-none" />
                </div>
                <span className="font-display font-bold text-sm tracking-tight text-neutral-900 group-hover:text-black transition-colors">bythex</span>
              </div>
              <span className="md:hidden text-neutral-250 font-light text-neutral-300">|</span>

              <h1 className="font-display font-medium text-lg text-neutral-900 tracking-tight flex items-center gap-2">
                <MessageSquare className="w-4.5 h-4.5 text-neutral-500" />
                Direct Messages
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <span className="bg-neutral-100 text-[10px] font-mono font-bold text-neutral-600 px-2.5 py-1 rounded-full">
                {chats.length} active circles
              </span>
              {onOpenSettings && (
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="p-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-800 transition-colors cursor-pointer flex items-center justify-center shadow-2xs"
                  title="Open Settings & Blocked Users"
                >
                  <Settings className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Search & New Conversation controls */}
        <div className="p-3 border-b border-neutral-150 bg-neutral-50/70 flex items-center gap-2 select-none">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-neutral-400" />
            <input
              type="text"
              placeholder="Search chats, messages, or builders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white text-xs border border-neutral-200 focus:outline-none focus:border-neutral-450 pl-8 pr-7 py-2 rounded-xl font-sans"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-2 p-0.5 text-neutral-400 hover:text-neutral-600 outline-none"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            onClick={() => {
              setShowNewChatPanel(!showNewChatPanel);
              if (!showNewChatPanel) {
                setSearchQuery('');
              }
            }}
            className={`p-2 rounded-xl border flex items-center justify-center transition-all select-none duration-150 hover:scale-105 active:scale-95 ${
              showNewChatPanel 
                ? 'bg-neutral-900 border-neutral-900 text-white shadow-sm' 
                : 'bg-white hover:bg-neutral-100 border-neutral-200 text-neutral-600 hover:text-neutral-900'
            }`}
            title="Choose a developer to message"
          >
            <UserPlus className="w-4 h-4" />
          </button>
        </div>

        {/* List of active chat rooms */}
        <div id="chats-preview-list" className="flex flex-col flex-grow overflow-y-auto">
          {/* New Chat Available builders list panel */}
          {(showNewChatPanel || searchQuery.trim() !== '') && (
            <div className="bg-indigo-50/30 border-b border-indigo-100/50 p-3 flex flex-col gap-2">
              <span className="font-mono text-[9px] font-bold text-indigo-700 tracking-wider uppercase px-1 flex items-center justify-between">
                <span>Start conversations ({
                  Object.values(MOCK_USERS).filter(u => u.id !== currentUser.id && 
                    (!searchQuery.trim() || 
                      u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                      u.username.toLowerCase().includes(searchQuery.toLowerCase())
                    )
                  ).length
                })</span>
                {showNewChatPanel && (
                  <button 
                    onClick={() => setShowNewChatPanel(false)}
                    className="text-[9px] text-neutral-400 hover:text-neutral-600 normal-case font-normal hover:underline"
                  >
                    Hide
                  </button>
                )}
              </span>
              
              <div className="flex flex-col gap-1">
                {Object.values(MOCK_USERS)
                  .filter((u) => u.id !== currentUser.id)
                  .filter((u) => {
                    const q = searchQuery.toLowerCase().trim();
                    if (!q) return showNewChatPanel;
                    return (
                      u.name.toLowerCase().includes(q) ||
                      u.username.toLowerCase().includes(q)
                    );
                  })
                  .map((u) => {
                    const hasActiveChat = chats.some((c) => c.user.id === u.id);
                    return (
                      <div
                        key={u.id}
                        onClick={() => {
                          onStartNewChat(u);
                          setShowNewChatPanel(false);
                          setSearchQuery('');
                        }}
                        className="flex items-center justify-between p-2 rounded-xl hover:bg-white border border-transparent hover:border-indigo-100 cursor-pointer transition-all active:scale-99"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="relative flex-shrink-0">
                            <img 
                              src={u.avatar} 
                              alt={u.name} 
                              className="w-8 h-8 rounded-full object-cover border border-neutral-200"
                              referrerPolicy="no-referrer"
                            />
                            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white shadow-2xs" />
                          </div>
                          <div className="min-w-0 leading-tight">
                            <h4 className="font-sans text-xs font-semibold text-neutral-900 truncate">
                              {u.name}
                            </h4>
                            <p className="font-mono text-[9px] text-neutral-400">
                              @{u.username}
                            </p>
                          </div>
                        </div>
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-mono font-medium ${
                          hasActiveChat 
                            ? 'bg-neutral-100 text-neutral-500' 
                            : 'bg-indigo-600 text-white font-semibold'
                        }`}>
                          {hasActiveChat ? 'Chatting' : 'Start DM'}
                        </span>
                      </div>
                    );
                  })}
                {Object.values(MOCK_USERS)
                  .filter((u) => u.id !== currentUser.id)
                  .filter((u) => {
                    const q = searchQuery.toLowerCase().trim();
                    if (!q) return showNewChatPanel;
                    return (
                      u.name.toLowerCase().includes(q) ||
                      u.username.toLowerCase().includes(q)
                    );
                  }).length === 0 && (
                  <p className="font-sans text-[10px] text-neutral-400 text-center py-2">
                    No matching builders found.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Active Chats Header */}
          {searchQuery.trim() !== '' && (
            <div className="px-4 py-2 border-b border-neutral-100 bg-neutral-50/50">
              <span className="font-mono text-[9px] font-bold text-neutral-400 tracking-wider uppercase">
                Active Matches ({
                  chats.filter((chat) => {
                    const q = searchQuery.toLowerCase().trim();
                    const nameMatches = chat.user.name.toLowerCase().includes(q) || chat.user.username.toLowerCase().includes(q);
                    const messageMatches = chat.messages.some((msg) => msg.content.toLowerCase().includes(q));
                    return nameMatches || messageMatches;
                  }).length
                })
              </span>
            </div>
          )}

          {chats.filter((chat) => {
            const q = searchQuery.toLowerCase().trim();
            if (!q) return true;
            const nameMatches = chat.user.name.toLowerCase().includes(q) || chat.user.username.toLowerCase().includes(q);
            const messageMatches = chat.messages.some((msg) => msg.content.toLowerCase().includes(q));
            return nameMatches || messageMatches;
          }).map((chat) => {
            const isSelected = chat.id === activeChatId;
            const lastMessage = chat.messages[chat.messages.length - 1];
            const q = searchQuery.toLowerCase().trim();
            
            // Find if there is a message matching the content search (if search is active)
            const matchedMessage = q
              ? chat.messages.find((m) => m.content.toLowerCase().includes(q))
              : null;
            
            // If the matched message is not the last message, we can show a "Matched message" section to provide context
            const showDifferentMatch = matchedMessage && lastMessage && matchedMessage.id !== lastMessage.id;
            
            return (
              <div
                key={chat.id}
                id={`chat-item-${chat.user.username}`}
                onClick={() => setActiveChatId(chat.id)}
                className={`flex gap-3.5 p-4 border-b border-neutral-100 transition-colors cursor-pointer text-left select-none relative ${
                  isSelected 
                    ? 'bg-neutral-150 border-neutral-300 bg-neutral-50/70 border-l-4 border-l-black' 
                    : 'hover:bg-neutral-50'
                }`}
              >
                <div className="relative flex-shrink-0">
                  <img 
                    src={chat.user.avatar} 
                    alt={chat.user.name} 
                    className="w-11 h-11 rounded-full object-cover border border-neutral-200"
                    referrerPolicy="no-referrer"
                  />
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white shadow-2xs" />
                </div>
                <div className="flex-grow min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-xs font-bold text-neutral-950 truncate flex items-center gap-0.5">
                      {chat.user.name}
                      {chat.user.isVerified && <span className="text-blue-500 text-[10px]">✓</span>}
                    </span>
                    <span className="font-mono text-[9px] text-neutral-400">
                      {lastMessage ? lastMessage.createdAt : ''}
                    </span>
                  </div>
                  <p className="font-mono text-[10px] text-neutral-400 mt-0.5">
                    @{chat.user.username}
                  </p>
                  <p className={`font-sans text-xs mt-1.5 truncate ${
                    chat.unreadCount > 0 && !isSelected ? 'text-black font-semibold' : 'text-neutral-500'
                  }`}>
                    {typingChats[chat.id] ? (
                      <span className="text-fuchsia-600 font-medium flex items-center gap-1 animate-pulse">
                        <span className="w-1.5 h-1.5 bg-fuchsia-500 rounded-full animate-ping inline-block flex-shrink-0" />
                        @{chat.user.username} is typing...
                      </span>
                    ) : (
                      lastMessage ? lastMessage.content : 'No messages yet.'
                    )}
                  </p>
                  {showDifferentMatch && (
                    <p className="font-sans text-[10px] text-neutral-500 bg-neutral-100 px-2 py-1 rounded-lg mt-1 truncate flex items-center gap-1">
                      <span className="font-bold text-[9px] uppercase tracking-wider text-neutral-400">Match:</span>
                      "{matchedMessage.content}"
                    </p>
                  )}
                </div>

                {chat.unreadCount > 0 && !isSelected && (
                  <span className="absolute right-4 bottom-5 w-2 h-2 bg-black rounded-full" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Chat Conversation Panel (Col span 7) */}
      <div className={`col-span-12 md:col-span-7 h-screen flex flex-col bg-neutral-50/50 ${
        activeChatId ? 'flex' : 'hidden md:flex'
      }`}>
        {activeChat ? (
          <>
            {/* Conversation Active Header */}
            <header className={`px-5 py-3.5 border-b border-purple-100 bg-gradient-to-r from-purple-50 via-fuchsia-50/40 to-pink-50 flex justify-between items-center select-none shadow-sm transition-all duration-300 ${
              typingChats[activeChat.id] ? 'animate-pulse ring-2 ring-purple-300/80 bg-purple-100/80' : ''
            }`}>
              <div className="flex items-center gap-2.5">
                {/* Back Arrow to exit active chat room and return to Directory list on mobile or clear context */}
                <button
                  id="btn-close-active-chat"
                  type="button"
                  onClick={() => setActiveChatId(null)}
                  className="p-1.5 rounded-xl hover:bg-white text-purple-700 hover:text-black transition-colors flex items-center justify-center gap-1 cursor-pointer mr-0.5 border border-purple-200"
                  title="Exit Chat Room"
                >
                  <ArrowLeft className="w-5 h-5 text-purple-700" />
                </button>
                <div className="relative">
                  <img 
                    src={activeChat.user.avatar} 
                    alt={activeChat.user.name} 
                    className="w-10 h-10 rounded-full object-cover border-2 border-purple-400 shadow-sm"
                    referrerPolicy="no-referrer"
                  />
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white shadow-2xs" />
                </div>
                <div className="flex flex-col leading-none">
                  <span className="font-sans text-xs font-bold text-purple-950 flex items-center gap-1">
                    {activeChat.user.name}
                    {activeChat.user.isVerified && <span className="bg-blue-600 text-white rounded-full w-3.5 h-3.5 flex items-center justify-center text-[9px]">✓</span>}
                  </span>
                  <span className="font-mono text-[10px] text-purple-700 mt-0.5 font-medium flex items-center gap-1">
                    @{activeChat.user.username} • {typingChats[activeChat.id] ? (
                      <span className="text-fuchsia-600 font-bold flex items-center gap-1 animate-pulse">
                        <span className="w-1.5 h-1.5 bg-fuchsia-500 rounded-full animate-ping" />
                        typing...
                      </span>
                    ) : (
                      <span className="text-emerald-600 font-semibold">Active Now</span>
                    )}
                  </span>
                </div>
              </div>
              <div className="relative flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-1.5 font-mono text-[10px] text-fuchsia-800 bg-gradient-to-r from-purple-100 to-fuchsia-100 px-3 py-1.5 rounded-full border border-purple-200 shadow-2xs">
                  <Sparkles className="w-3.5 h-3.5 text-fuchsia-600 animate-spin" />
                  Colorful Chat Live
                </div>
                
                {/* Chat Settings Gear Button */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowChatSettings(!showChatSettings)}
                    className="p-2 rounded-xl bg-white/80 hover:bg-white text-purple-900 border border-purple-200 shadow-2xs transition-colors cursor-pointer flex items-center justify-center"
                    title="Chat Settings & Options"
                  >
                    <Settings className="w-4 h-4" />
                  </button>

                  {showChatSettings && (
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-neutral-200 p-1.5 z-30 flex flex-col gap-1 select-none">
                      <div className="px-3 py-2 border-b border-neutral-100 mb-1">
                        <span className="font-mono text-[9px] uppercase tracking-wider text-neutral-400 font-bold block">Chat Options</span>
                        <span className="font-sans text-xs font-bold text-neutral-900 truncate block">@{activeChat.user.username}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setIsMuted(!isMuted);
                          setShowChatSettings(false);
                          if (triggerToast) triggerToast(isMuted ? 'Chat notifications unmuted' : 'Chat notifications muted 🔕', 'success');
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-sans text-neutral-700 hover:bg-neutral-100 transition-colors flex items-center gap-2 cursor-pointer"
                      >
                        <BellOff className="w-3.5 h-3.5 text-neutral-500" />
                        <span>{isMuted ? 'Unmute Notifications' : 'Mute Notifications'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setShowChatSettings(false);
                          if (onClearChat && activeChat) {
                            onClearChat(activeChat.id);
                          }
                          if (triggerToast) triggerToast('Chat history cleared 🗑️', 'success');
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-sans text-neutral-700 hover:bg-neutral-100 transition-colors flex items-center gap-2 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-neutral-500" />
                        <span>Clear Messages</span>
                      </button>

                      <div className="h-[1px] bg-neutral-100 my-1" />

                      <button
                        type="button"
                        onClick={() => {
                          setShowChatSettings(false);
                          if (onBlockUser && activeChat) {
                            onBlockUser(activeChat.user.id);
                          }
                          setActiveChatId(null);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-sans text-rose-600 hover:bg-rose-50 transition-colors flex items-center gap-2 cursor-pointer font-semibold"
                      >
                        <Ban className="w-3.5 h-3.5 text-rose-500" />
                        <span>Block @{activeChat.user.username}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </header>

            {/* Scrollable messages container list */}
            <div id="chat-messages-scroll" className="flex-1 overflow-y-auto p-4 md:p-5 flex flex-col gap-4">
              <div className="mx-auto text-center py-4 px-5 rounded-2xl bg-white border border-neutral-100 max-w-sm select-none">
                <p className="font-mono text-[10px] text-neutral-400">
                  SECURE LOCAL CHAT SESSION
                </p>
                <p className="font-sans text-[11px] text-neutral-500 mt-1">
                  You are chatting with {activeChat.user.name}. Automated generative replies are active.
                </p>
              </div>

              {activeChat.messages.map((msg) => {
                const isMyMessage = msg.senderId === currentUser.id;
                
                return (
                  <div 
                    key={msg.id}
                    className={`flex flex-col max-w-[85%] ${isMyMessage ? 'self-end items-end' : 'self-start items-start'}`}
                  >
                    <div className={`px-4 py-2.5 rounded-2xl text-xs md:text-sm shadow-sm leading-relaxed whitespace-pre-line ${
                      isMyMessage 
                        ? 'bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 text-white rounded-br-none shadow-md' 
                        : 'bg-white text-purple-950 border border-purple-200/80 rounded-bl-none shadow-xs'
                    }`}>
                      {msg.image && (
                        <div 
                          className="mb-2 rounded-xl overflow-hidden max-w-sm border border-neutral-150 shadow-sm bg-neutral-100 relative group/msg-photo cursor-pointer"
                          onClick={() => {
                            if (onRemoveMessagePhoto && activeChatId) {
                              onRemoveMessagePhoto(activeChatId, msg.id);
                            }
                          }}
                          title="Click to instantly remove photo from this message log"
                        >
                          <img 
                            src={msg.image} 
                            alt="Shared photography" 
                            className="max-h-60 object-cover rounded-xl w-full group-hover/msg-photo:brightness-75 transition-all"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/msg-photo:opacity-100 flex items-center justify-center transition-all">
                            <span className="bg-red-600 text-white font-sans text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm">
                              Remove Photo
                            </span>
                          </div>
                        </div>
                      )}
                      {msg.content}
                    </div>
                    <span className="font-mono text-[9px] text-neutral-400 mt-1 flex items-center gap-1">
                      {msg.createdAt}
                      {isMyMessage && <CheckCircle2 className="w-3 h-3 text-neutral-400" />}
                    </span>
                  </div>
                );
              })}

              {/* Bot or Partner active typing / generating indicator */}
              {activeChat && typingChats[activeChat.id] && (
                <div 
                  id="bot-typing-indicator"
                  className="flex flex-col max-w-[85%] self-start items-start animate-fade-in"
                >
                  <div className="px-4 py-2.5 rounded-2xl text-xs bg-white text-neutral-900 border border-neutral-200/60 rounded-bl-none shadow-xs flex items-center gap-2">
                    <span className="font-sans font-medium text-neutral-500 flex items-center gap-1.5 leading-none">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping" />
                      @{activeChat.user.username} is writing
                    </span>
                    <div className="flex gap-1 items-center bg-neutral-100/60 px-2 py-1 rounded-lg">
                      <span className="w-1.5 h-1.5 bg-neutral-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                      <span className="w-1.5 h-1.5 bg-neutral-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                      <span className="w-1.5 h-1.5 bg-neutral-500 rounded-full animate-bounce" />
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Sticky message form footer input */}
            <div id="chat-input-toolbar-wrapper" className="bg-white border-t border-neutral-200 p-4">
              {/* Partner Quick Send and Predefined Photo sharing panel */}
              <div id="partner-quick-sender-tray" className="mb-3.5 flex flex-col gap-2.5 bg-neutral-50/70 p-3 rounded-2xl border border-neutral-150">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-neutral-400 font-bold flex items-center gap-1.55">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse flex-shrink-0" />
                    Instant Partner Photo Send & Chat Buttons
                  </span>
                  <span className="font-mono text-[8px] text-neutral-400">
                    Click to instantly send
                  </span>
                </div>

                {/* Instant Preset Art & Concept Snaps to send directly */}
                <div className="flex gap-2.5 overflow-x-auto pb-1.5 pt-0.5 scrollbar-thin scrollbar-thumb-neutral-200">
                  <button
                    type="button"
                    onClick={() => setShowPhotoSelector(prev => !prev)}
                    className="flex-shrink-0 w-12 h-12 rounded-xl border-2 border-dashed border-neutral-200 hover:border-black hover:bg-white flex flex-col items-center justify-center text-[10px] font-semibold text-neutral-400 hover:text-black transition-all group cursor-pointer"
                    title="Upload Custom Image"
                  >
                    <Camera className="w-4 h-4 text-neutral-400 group-hover:scale-105 transition-transform" />
                    <span className="text-[8px] font-mono mt-0.5 font-bold uppercase tracking-wide">Upload</span>
                  </button>

                  {[
                    { url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&q=80', label: 'Tech Setup' },
                    { url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80', label: 'Coffee workspace' },
                    { url: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=600&q=80', label: 'Minimalist Wireframe' },
                    { url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80', label: 'Cosmic shaders' },
                    { url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80', label: 'Brutalist mock' },
                    { url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80', label: 'Studio puppy' }
                  ].map((p, idx) => (
                    <div
                      key={idx}
                      onClick={() => {
                        onSendMessage(activeChatId, `Look at this incredible photo: "${p.label}"! I wanted to share this design inspiration with you. 📸✨`, p.url);
                      }}
                      className="relative flex-shrink-0 w-12 h-12 rounded-xl overflow-hidden border border-neutral-200 hover:border-neutral-800 transition-all cursor-pointer group shadow-xs bg-neutral-100"
                      title={`Instantly send photo: ${p.label}`}
                    >
                      <img
                        src={p.url}
                        alt={p.label}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-200"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-bold text-[16px]">
                        +
                      </div>
                      <span className="absolute bottom-0 inset-x-0 bg-black/80 text-[7px] text-white text-center pb-0.5 truncate font-sans tracking-tight">
                        {p.label}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Instant Dialogue Action pills */}
                <div className="flex gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
                  {[
                    { text: 'Check out this design layout! 📐', img: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=600&q=80' },
                    { text: 'Look at this creative workstation! 💻', img: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80' },
                    { text: 'Just completed a beautiful build! 🚀', img: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&q=80' },
                    { text: 'Inspirational wallpaper concept ✨', img: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80' }
                  ].map((btn, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        onSendMessage(activeChatId, btn.text, btn.img);
                      }}
                      className="flex-shrink-0 bg-white hover:bg-neutral-150 hover:border-neutral-400 text-neutral-800 font-sans text-[10px] font-semibold px-2.5 py-1.5 rounded-xl border border-neutral-200 transition-all select-none flex items-center gap-1 cursor-pointer active:scale-95 shadow-2xs"
                    >
                      <span>📸</span>
                      <span>{btn.text}</span>
                    </button>
                  ))}
                </div>

                {/* Instant Text-Only Dialogue Action pills */}
                <div className="flex gap-1.5 overflow-x-auto pt-1 pb-0.5 scrollbar-none border-t border-dashed border-neutral-200">
                  <span className="flex-shrink-0 font-mono text-[8px] uppercase font-bold tracking-wider text-neutral-400 self-center mr-1">
                    Text Only:
                  </span>
                  {[
                    'Hey there! How is the build going? ⚡',
                    'Outstanding design, love the vibe! 🎨',
                    'Let\'s collaborate on a master branch! 🤝',
                    'What framework did you choose here? 💻',
                    'Are you free for a quick live code share? 🎥',
                    'This workspace looks super clean! ✨',
                    'Let\'s sync up after today\'s push! 🚀',
                    'Do you have any UX feedback for me? 📐'
                  ].map((txt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        onSendMessage(activeChatId, txt);
                      }}
                      className="flex-shrink-0 bg-neutral-100 hover:bg-neutral-200 hover:border-neutral-300 text-neutral-800 font-sans text-[10px] font-medium px-2.5 py-1.2 rounded-xl border border-neutral-200/60 transition-all select-none flex items-center gap-1 cursor-pointer active:scale-95 shadow-2xs"
                    >
                      <span>💬</span>
                      <span>{txt}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Attached image preview area with instant click behavior */}
              {attachedImage && (
                <div 
                  className="mb-3.5 relative inline-block cursor-pointer group/preview"
                  onClick={() => setAttachedImage(null)}
                  title="Click directly to instantly remove photo"
                >
                  <div className="relative rounded-2xl overflow-hidden border border-neutral-200 shadow-md hover:border-red-500 transition-all">
                    <img 
                      src={attachedImage} 
                      alt="Pending attachment thumbnail" 
                      className="w-24 h-24 object-cover group-hover/preview:opacity-75 transition-opacity"
                    />
                    <div className="absolute inset-0 bg-red-600/10 opacity-0 group-hover/preview:opacity-100 flex items-center justify-center transition-opacity">
                      <span className="bg-red-600 text-[8px] font-mono font-bold text-white px-2 py-1 rounded-md uppercase tracking-wider shadow-sm">
                        Remove
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setAttachedImage(null);
                      }}
                      title="Remove attachment"
                      className="absolute top-1.5 right-1.5 p-1 bg-black/75 hover:bg-black rounded-full text-white transition-colors z-10"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="absolute -bottom-2 -right-2 bg-neutral-900 text-[8px] font-mono font-bold text-white px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                    Ready
                  </span>
                </div>
              )}

              {/* Photo selection popover drawer */}
              {showPhotoSelector && (
                <div className="mb-4 p-4 border border-neutral-150 rounded-2xl bg-neutral-50/50 flex flex-col gap-3.5 animate-in fade-in slide-in-from-bottom-2 duration-150">
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-xs text-neutral-900 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                      Attach High-Fidelity Artwork
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowPhotoSelector(false)}
                      className="text-neutral-400 hover:text-neutral-600 p-0.5"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Preset artworks */}
                  <div className="grid grid-cols-5 gap-2">
                    {CHAT_IMAGE_PRESETS.map((preset, i) => (
                      <div 
                        key={i}
                        onClick={() => {
                          setAttachedImage(preset.url);
                          setShowPhotoSelector(false);
                        }}
                        className="aspect-square rounded-xl overflow-hidden cursor-pointer border border-neutral-200 hover:border-black hover:scale-105 active:scale-95 transition-all relative group"
                        title={preset.label}
                      >
                        <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                        <span className="absolute bottom-0 inset-x-0 bg-black/50 text-[8px] font-mono text-white text-center py-0.5 truncate opacity-0 group-hover:opacity-100 transition-opacity">
                          {preset.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Standard file input or direct URL link input */}
                  <div className="flex flex-col gap-2 mt-1">
                    <div className="flex items-center gap-2">
                      <input 
                        type="file" 
                        accept="image/*" 
                        id="chat-file-upload-input" 
                        className="hidden" 
                        onChange={handleFileChange} 
                      />
                      <button
                        type="button"
                        onClick={() => document.getElementById('chat-file-upload-input')?.click()}
                        className="flex-1 py-2 border border-neutral-200/80 hover:bg-neutral-100 text-neutral-700 rounded-xl font-sans text-xs font-semibold select-none flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        Upload Device Photo
                      </button>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Or input dynamic image hyperlink URL..."
                        value={customImageUrl}
                        onChange={(e) => setCustomImageUrl(e.target.value)}
                        className="flex-grow bg-white border border-neutral-200 hover:border-neutral-300 focus:outline-none px-3 py-1.5 text-xs rounded-xl font-sans"
                      />
                      <button
                        type="button"
                        onClick={handleCustomUrlSubmit}
                        disabled={!customImageUrl.trim()}
                        className="bg-neutral-900 text-white disabled:bg-neutral-100 disabled:text-neutral-400 hover:bg-black px-4.5 rounded-xl font-sans text-xs font-semibold select-none transition-colors"
                      >
                        Attach Link
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSend} id="chat-input-toolbar" className="flex items-center gap-2">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowAiMenu(prev => !prev)}
                    className="p-3 rounded-xl border bg-indigo-50/80 hover:bg-indigo-100 border-indigo-200 text-indigo-600 flex items-center justify-center transition-colors select-none shadow-xs cursor-pointer"
                    title="Gemini AI Message Assist"
                  >
                    <Sparkles className={`w-4 h-4 ${isAiLoading ? 'animate-spin' : 'animate-pulse'}`} />
                  </button>

                  {showAiMenu && (
                    <div className="absolute bottom-full left-0 mb-2 w-64 bg-white border border-neutral-200 rounded-2xl shadow-xl p-3 z-50 font-sans">
                      <div className="flex items-center justify-between pb-2 mb-2 border-b border-neutral-100">
                        <span className="font-display font-bold text-xs text-neutral-900 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                          Gemini AI Assist
                        </span>
                        <button type="button" onClick={() => setShowAiMenu(false)} className="text-neutral-400 hover:text-neutral-600">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleAiAssist("Draft a friendly, upbeat reply acknowledging what they said.")}
                          className="w-full text-left px-3 py-2 rounded-xl text-xs hover:bg-neutral-100 text-neutral-700 font-medium transition-colors cursor-pointer"
                        >
                          ✨ Suggest Friendly Reply
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAiAssist("Write an enthusiastic, energetic response with emojis.")}
                          className="w-full text-left px-3 py-2 rounded-xl text-xs hover:bg-neutral-100 text-neutral-700 font-medium transition-colors cursor-pointer"
                        >
                          🔥 Hype & Energy Response
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAiAssist("Draft a polite, professional collaboration inquiry.")}
                          className="w-full text-left px-3 py-2 rounded-xl text-xs hover:bg-neutral-100 text-neutral-700 font-medium transition-colors cursor-pointer"
                        >
                          💼 Professional Collaboration
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAiAssist("Write a thoughtful, supportive message expressing appreciation.")}
                          className="w-full text-left px-3 py-2 rounded-xl text-xs hover:bg-neutral-100 text-neutral-700 font-medium transition-colors cursor-pointer"
                        >
                          ❤️ Warm & Supportive
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setShowPhotoSelector(prev => !prev)}
                  className={`p-3 rounded-xl border flex items-center justify-center transition-colors select-none ${
                    showPhotoSelector 
                      ? 'bg-neutral-100 border-neutral-300 text-neutral-900' 
                      : attachedImage 
                        ? 'bg-neutral-50 border-neutral-200 text-indigo-600' 
                        : 'bg-neutral-50/50 hover:bg-neutral-100 border-neutral-200 text-neutral-500 hover:text-neutral-800'
                  }`}
                  title="Attach Photo"
                >
                  <ImageIcon className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setShowAiImageModal(true)}
                  className="p-3 rounded-xl border bg-fuchsia-50/80 hover:bg-fuchsia-100 border-fuchsia-200 text-fuchsia-700 flex items-center justify-center transition-colors select-none shadow-xs cursor-pointer"
                  title="Create & Edit Image with Gemini AI"
                >
                  <Wand2 className="w-4 h-4" />
                </button>

                <input
                  id="chat-field-input"
                  type="text"
                  placeholder={`Compose message to @${activeChat.user.username}...`}
                  value={typedText}
                  onChange={(e) => setTypedText(e.target.value)}
                  className="flex-grow bg-neutral-100 hover:bg-neutral-200/50 focus:bg-white text-xs md:text-sm border border-transparent focus:border-neutral-300 focus:outline-none px-4 py-3 rounded-xl transition-all font-sans"
                />

                <button
                  type="submit"
                  disabled={!typedText.trim() && !attachedImage}
                  className="bg-black hover:bg-neutral-800 disabled:opacity-30 disabled:hover:bg-black text-white px-5 py-3 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all duration-100 select-none shadow-sm flex-shrink-0"
                >
                  <Send className="w-4 h-4" />
                  <span className="font-sans text-xs font-bold uppercase tracking-wider hidden sm:inline">Send</span>
                </button>
              </form>
            </div>

            {/* AI Image Generation & Editing Modal */}
            {showAiImageModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
                <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-neutral-200 overflow-hidden flex flex-col font-sans">
                  <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between bg-gradient-to-r from-purple-50 to-fuchsia-50">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 text-white flex items-center justify-center shadow-sm">
                        <Wand2 className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-sm text-neutral-900">Gemini AI Image Studio</h3>
                        <p className="font-mono text-[10px] text-purple-700">Create & Edit with Text Prompts</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAiImageModal(false);
                        setGeneratedAiImageUrl(null);
                        setAiImagePrompt('');
                      }}
                      className="p-1.5 rounded-xl hover:bg-white text-neutral-400 hover:text-neutral-700 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="p-6 flex flex-col gap-4">
                    <form onSubmit={handleGenerateAiImage} className="flex flex-col gap-3">
                      <label className="font-sans text-xs font-semibold text-neutral-700">
                        Describe what image you want to create or edit:
                      </label>
                      <textarea
                        rows={3}
                        value={aiImagePrompt}
                        onChange={(e) => setAiImagePrompt(e.target.value)}
                        placeholder="e.g. A futuristic cybernetic Tokyo workspace with neon shaders and cinematic lighting..."
                        className="w-full bg-neutral-50 border border-neutral-200 rounded-2xl p-3 text-xs focus:outline-none focus:border-purple-500 font-sans resize-none"
                      />

                      <div className="flex flex-wrap gap-1.5">
                        {[
                          'Cyberpunk neon workspace 🌆',
                          'Minimalist wireframe UI mockup ✨',
                          'Cosmic purple abstract art 🌌',
                          'Creative coffee aesthetic ☕'
                        ].map((suggestion, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setAiImagePrompt(suggestion)}
                            className="text-[10px] bg-purple-50 hover:bg-purple-100 text-purple-800 px-2.5 py-1 rounded-lg border border-purple-200 transition-colors font-medium"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>

                      <button
                        type="submit"
                        disabled={!aiImagePrompt.trim() || aiImageGenerating}
                        className="mt-1 w-full py-3 bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 hover:opacity-95 disabled:opacity-40 text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Wand2 className={`w-4 h-4 ${aiImageGenerating ? 'animate-spin' : ''}`} />
                        <span>{aiImageGenerating ? 'Generating AI Image...' : 'Generate with Gemini AI'}</span>
                      </button>
                    </form>

                    {generatedAiImageUrl && (
                      <div className="mt-2 flex flex-col gap-3 animate-in fade-in duration-200">
                        <div className="relative rounded-2xl overflow-hidden border border-purple-200 shadow-md aspect-square bg-neutral-100">
                          <img src={generatedAiImageUrl} alt="Generated AI Artwork" className="w-full h-full object-cover" />
                          <span className="absolute bottom-2 left-2 bg-black/75 backdrop-blur-md text-white font-mono text-[9px] px-2.5 py-1 rounded-lg">
                            ✨ Gemini AI Generated
                          </span>
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setAttachedImage(generatedAiImageUrl);
                              setShowAiImageModal(false);
                              setGeneratedAiImageUrl(null);
                              setAiImagePrompt('');
                              if (triggerToast) triggerToast('AI image attached to message! 🎨', 'success');
                            }}
                            className="flex-1 py-3 bg-black hover:bg-neutral-800 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Attach & Send in Chat</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setGeneratedAiImageUrl(null)}
                            className="px-4 py-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-xl text-xs font-semibold transition-colors"
                          >
                            Retry
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex-grow flex flex-col items-center justify-center text-center p-6 select-none bg-neutral-50/30 font-sans">
            <div className="w-12 h-12 bg-neutral-100 rounded-full flex items-center justify-center text-xl mb-3 text-neutral-500">
              ✉
            </div>
            <h3 className="font-display font-medium text-sm text-neutral-900">Your Custom Secure Rooms</h3>
            <p className="font-sans text-xs text-neutral-400 max-w-xs mt-1">
              Select an active chat from the sidebar folder or pick a partner below to start messaging instantly.
            </p>

            {/* Quick Partner Chat Launcher Grid */}
            <div className="mt-8 w-full max-w-md bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm text-left">
              <span className="font-mono text-[9px] uppercase tracking-wider text-neutral-400 font-bold block mb-3.5 pl-0.5">
                ⚡ Creator Partners Online
              </span>
              
              <div className="flex flex-col gap-2.5">
                {Object.values(MOCK_USERS)
                  .filter((u) => u.id !== currentUser.id)
                  .map((u) => (
                    <div
                      key={u.id}
                      onClick={() => onStartNewChat(u)}
                      className="group flex items-center justify-between p-3 rounded-xl border border-neutral-150 bg-neutral-50/40 hover:bg-neutral-50 hover:border-neutral-300 transition-all cursor-pointer active:scale-99"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img 
                          src={u.avatar} 
                          alt={u.name} 
                          className="w-10 h-10 rounded-full object-cover border border-neutral-200"
                          referrerPolicy="no-referrer"
                        />
                        <div className="min-w-0">
                          <h4 className="font-sans text-xs font-bold text-neutral-900 group-hover:text-black transition-colors flex items-center gap-1">
                            {u.name}
                            {u.isVerified && <span className="text-blue-500 text-[10px]">✓</span>}
                          </h4>
                          <p className="font-mono text-[9px] text-neutral-400">
                            @{u.username}
                          </p>
                          <p className="font-sans text-[10px] text-neutral-500 truncate max-w-[200px] mt-0.5">
                            {u.bio}
                          </p>
                        </div>
                      </div>
                      
                      <button
                        type="button"
                        className="bg-black hover:bg-neutral-800 text-white text-[10px] font-sans font-semibold px-3 py-1.5 rounded-xl transition-all shadow-xs flex items-center gap-1 group-hover:scale-105 active:scale-95"
                      >
                        <span>Message</span>
                        <span>→</span>
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
