/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { User, Post } from '../types';
import PostCard from './PostCard';
import { Calendar, Globe, MapPin, Edit3, Save, X, Sparkles, Check, Mail, LogOut, Camera, UploadCloud, PenSquare, Image as ImageIcon, Radio, Video, UserPlus, UserCheck, Music } from 'lucide-react';
import { GoLiveModal } from './GoLiveModal';
import { ProfessionalDashboardModal } from './ProfessionalDashboardModal';
import { motion } from 'motion/react';

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80'
];

const BANNER_PRESETS = [
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1604871000636-074fa5117945?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=1000&q=80'
];

interface ProfileViewProps {
  currentUser: User;
  profileUser?: User; // optionally view another user's profile
  onUpdateUser: (updatedUser: User) => void;
  myPosts: Post[];
  onLike: (postId: string) => void;
  onRepost: (postId: string) => void;
  onBookmark: (postId: string) => void;
  onAddComment: (postId: string, content: string) => void;
  onUpdatePost: (postId: string, content: string) => void;
  onPublishPost: (content: string, image: string | undefined, video: string | undefined, tagsList: string[], isOnline?: boolean, broadcastInfo?: string, music?: string, musicSync?: number) => void;
  isFollowing?: boolean;
  onToggleFollow?: (userId: string) => void;
  onStartMessage?: (userId: string) => void;
  onViewProfile?: (userId: string) => void;
  onLogout?: () => void;
  onSharePhotoInDM?: (recipientId: string, imageUrl: string, messageText: string) => void;
  onTriggerToast?: (message: string, type?: 'success' | 'heart' | 'alert' | 'info') => void;
  onWatch?: (post: Post) => void;
  onSubscribeVerification?: () => void;
  onOpenMpesaBundles?: () => void;
  onOpenSendMoney?: () => void;
}

export default function ProfileView({
  currentUser,
  profileUser,
  onUpdateUser,
  myPosts,
  onLike,
  onRepost,
  onBookmark,
  onAddComment,
  onUpdatePost,
  onPublishPost,
  isFollowing = false,
  onToggleFollow,
  onStartMessage,
  onViewProfile,
  onLogout,
  onSharePhotoInDM,
  onTriggerToast,
  onWatch,
  onSubscribeVerification,
  onOpenMpesaBundles,
  onOpenSendMoney
}: ProfileViewProps) {
  const targetUser = profileUser || currentUser;
  const isOwnProfile = targetUser.id === currentUser.id;
  const isVerifiedCreator = targetUser.isVerified || targetUser.followersCount >= 1000;

  const [isEditing, setIsEditing] = useState(false);
  const [showProDashboard, setShowProDashboard] = useState(false);
  const [editedName, setEditedName] = useState(currentUser.name);
  const [editedBio, setEditedBio] = useState(currentUser.bio);
  const [editedWebsite, setEditedWebsite] = useState(currentUser.website || '');
  const [editedLocation, setEditedLocation] = useState(currentUser.location || '');
  const [editedBanner, setEditedBanner] = useState(currentUser.banner);
  const [editedAvatar, setEditedAvatar] = useState(currentUser.avatar);

  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [showBannerModal, setShowBannerModal] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [content, setContent] = useState('');
  const [image, setImage] = useState<string | undefined>(undefined);
  const [videoUrl, setVideoUrl] = useState<string | undefined>(undefined);
  const [selectedMusic, setSelectedMusic] = useState<string>('');
  const [musicSyncOffset, setMusicSyncOffset] = useState<number>(0);
  const [showMusicSyncPicker, setShowMusicSyncPicker] = useState(false);
  const [isGoLiveOpen, setIsGoLiveOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const phoneVideoInputRef = useRef<HTMLInputElement>(null);

  const POPULAR_TRACKS = [
    'Cosmic Journey - Lo-Fi Beats (120 BPM)',
    'Starlight Lullaby - Ambient (85 BPM)',
    'Neon Horizon - Synthwave (128 BPM)',
    'Acoustic Sunrise - Folk (95 BPM)',
    'Cybernetic Pulse - Electronic (135 BPM)',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !image && !videoUrl) return;
    
    const tags = content.match(/#\w+/g) || [];
    const musicFinal = selectedMusic ? `${selectedMusic} (Sync: +${musicSyncOffset}s)` : undefined;
    onPublishPost(content, image, videoUrl, tags, true, undefined, musicFinal, musicSyncOffset);
    setContent('');
    setImage(undefined);
    setVideoUrl(undefined);
    setSelectedMusic('');
    setMusicSyncOffset(0);
    setShowMusicSyncPicker(false);
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const isVideo = file.type.startsWith('video/');
      const reader = new FileReader();
      reader.onloadend = () => {
        if (isVideo) {
          setVideoUrl(reader.result as string);
        } else {
          setImage(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Reset editing mode when target profile user changes
  useEffect(() => {
    setIsEditing(false);
    setEditedName(currentUser.name);
    setEditedBio(currentUser.bio);
    setEditedWebsite(currentUser.website || '');
    setEditedLocation(currentUser.location || '');
    setEditedBanner(currentUser.banner);
    setEditedAvatar(currentUser.avatar);
  }, [targetUser.id, currentUser]);

  const handleAvatarFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditedAvatar(reader.result as string);
        setIsEditing(true);
        setShowAvatarModal(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBannerFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditedBanner(reader.result as string);
        setIsEditing(true);
        setShowBannerModal(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleAvatarDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleAvatarFile(e.dataTransfer.files[0]);
    }
  };

  const handleBannerDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleBannerFile(e.dataTransfer.files[0]);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser({
      ...currentUser,
      name: editedName,
      bio: editedBio,
      website: editedWebsite,
      location: editedLocation,
      banner: editedBanner,
      avatar: editedAvatar
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedName(currentUser.name);
    setEditedBio(currentUser.bio);
    setEditedWebsite(currentUser.website || '');
    setEditedLocation(currentUser.location || '');
    setEditedBanner(currentUser.banner);
    setEditedAvatar(currentUser.avatar);
    setIsEditing(false);
  };

  return (
    <div id="profile-view-root" className="flex flex-col flex-grow bg-neutral-50/10 max-h-screen overflow-y-auto min-h-screen pb-24">
      {/* 1. Header Navigation Banner */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-md z-10 px-5 py-4 flex items-center justify-between select-none">
        <div className="flex items-center gap-3">
          {/* Mobile Logo on top-left of viewport */}
          <div 
            className="md:hidden flex items-center gap-1.5 cursor-pointer group" 
            onClick={() => {
              document.getElementById('profile-view-root')?.scrollTo({ top: 0, behavior: 'smooth' });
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

          <div>
            <h1 className="font-display font-medium text-lg text-neutral-900 tracking-tight flex items-center gap-1.5">
              {targetUser.name}
              {isVerifiedCreator && <span className="text-blue-500 text-xs">✓</span>}

            </h1>
            <p className="font-mono text-[10px] text-neutral-400">
              @{targetUser.username} • {myPosts.length} post{myPosts.length !== 1 ? 's' : ''} broadcasted
            </p>
          </div>
        </div>
      </header>

      {/* 2. Banner & Identity Frame */}
      <div id="profile-hero-section" className="relative">
        {/* Banner container */}
        <div className="h-44 md:h-52 bg-neutral-200 overflow-hidden relative border-b border-neutral-100 group/banner">
          <img 
            src={isOwnProfile ? editedBanner : targetUser.banner} 
            alt="Profile banner"
            className="w-full h-full object-cover select-none"
            referrerPolicy="no-referrer"
          />
          {isOwnProfile && (
            <button
              type="button"
              id="btn-edit-banner-overlay"
              onClick={() => {
                setShowBannerModal(true);
              }}
              className="absolute inset-0 bg-black/40 opacity-0 group-hover/banner:opacity-100 flex flex-col items-center justify-center text-white font-sans text-xs font-semibold transition-opacity cursor-pointer gap-1"
            >
              <Camera className="w-5 h-5 text-white animate-pulse" />
              <span className="font-sans text-xs font-bold leading-none tracking-wide text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)]">Change Banner Aesthetics</span>
            </button>
          )}
        </div>

        {/* Floating Avatar */}
        <div className="absolute top-28 md:top-36 left-5">
          <div className="relative inline-block group/avatar">
            <img 
              src={isOwnProfile ? editedAvatar : targetUser.avatar} 
              alt="Profile avatar"
              className="w-24 h-24 md:w-28 md:h-28 rounded-full object-cover border-4 border-white bg-white ring-1 ring-neutral-200 shadow-md group-hover/avatar:brightness-90 transition-all duration-150"
              referrerPolicy="no-referrer"
            />
            <span className="absolute bottom-1 right-1 w-5 h-5 bg-emerald-500 rounded-full border-3 border-white shadow-md ring-2 ring-emerald-500/30 animate-pulse" title="Active Now" />
            {isOwnProfile && (
              <button
                type="button"
                id="btn-edit-avatar-overlay"
                onClick={() => {
                  setShowAvatarModal(true);
                }}
                className="absolute inset-0 bg-black/40 rounded-full flex flex-col items-center justify-center text-white opacity-0 group-hover/avatar:opacity-100 transition-opacity cursor-pointer border-4 border-transparent gap-0.5"
                title="Change Avatar Photo"
              >
                <Camera className="w-5 h-5 mb-0.5" />
                <span className="font-sans text-[9px] font-extrabold uppercase tracking-widest text-neutral-100 shadow-text">Modify</span>
              </button>
            )}

          </div>
        </div>

        {/* Action Button Edit/Save or Follow/Message */}
        <div className="flex justify-between items-center p-4 gap-2 select-none flex-wrap">
          {/* M-Pesa Wallet / Balance Button */}
          <button
            type="button"
            onClick={() => {
              if (onOpenMpesaBundles) onOpenMpesaBundles();
            }}
            className="flex items-center gap-2.5 bg-gradient-to-r from-emerald-600 via-green-600 to-emerald-700 hover:from-emerald-700 hover:to-green-800 text-white font-display text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition-all cursor-pointer group/wallet"
            title="Open M-Pesa Wallet & Bundles"
          >
            <div className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center font-mono text-xs">
              💳
            </div>
            <div className="flex flex-col text-left leading-tight">
              <span className="text-[9px] font-mono text-emerald-100 uppercase tracking-wider">M-Pesa Wallet</span>
              <span className="font-sans font-extrabold text-sm tracking-tight">Ksh 12,450.00</span>
            </div>
          </button>

          {isOwnProfile ? (
            <div className="flex gap-2 flex-wrap items-center">
              <button
                id="btn-professional-dashboard"
                onClick={() => {
                  if (targetUser.followersCount >= 5000) {
                    setShowProDashboard(true);
                  } else {
                    const msg = `🔒 5K Followers Required: You currently have ${targetUser.followersCount.toLocaleString()} followers. Reach 5,000 followers to activate Professional Dashboard & Go Live!`;
                    if (onTriggerToast) onTriggerToast(msg, 'alert');
                    else alert(msg);
                  }
                }}
                className={`flex items-center gap-2 text-xs font-display font-bold px-4 py-2 rounded-xl transition-all shadow-md cursor-pointer ${
                  targetUser.followersCount >= 5000
                    ? 'bg-gradient-to-r from-amber-500 to-emerald-600 hover:from-amber-600 hover:to-emerald-700 text-white'
                    : 'bg-neutral-200 text-neutral-600 hover:bg-neutral-300'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 animate-spin-slow" />
                <span>{targetUser.followersCount >= 5000 ? 'Professional Dashboard' : '🔒 Pro Dashboard (5K req)'}</span>
              </button>

              {!isEditing ? (
                <button
                  id="btn-edit-profile-trigger"
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 border border-neutral-300 hover:border-black text-xs font-semibold px-4 py-2 rounded-xl transition-all cursor-pointer text-neutral-800 hover:text-black bg-white"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit Aesthetics
                </button>
              ) : (
                <button
                  id="btn-edit-profile-cancel"
                  onClick={handleCancel}
                  className="flex items-center gap-1.5 border border-neutral-300 hover:border-red-500 hover:text-red-500 text-xs font-semibold px-3.5 py-2 rounded-xl transition-all cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Cancel
                </button>
              )}
            </div>
          ) : (
            <div className="flex gap-2">
              <motion.button
                id="btn-profile-follow-toggle"
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 450, damping: 15 }}
                onClick={() => onToggleFollow && onToggleFollow(targetUser.id)}
                className={`flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl transition-all cursor-pointer border ${
                  isFollowing
                    ? 'bg-neutral-100 hover:bg-neutral-200 text-neutral-800 border-neutral-300'
                    : 'bg-black hover:bg-neutral-800 text-white border-black'
                }`}
              >
                {isFollowing ? (
                  <>
                    <UserCheck className="w-4 h-4 text-emerald-600" />
                    <span>Following</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Follow</span>
                  </>
                )}
              </motion.button>
              {onStartMessage && (
                <button
                  id="btn-profile-message"
                  onClick={() => onStartMessage(targetUser.id)}
                  className="flex items-center gap-1.5 border border-neutral-300 hover:border-black text-xs font-semibold px-3 py-2 rounded-xl transition-all cursor-pointer text-neutral-800 hover:text-black bg-white"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Message
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 3. Biography Stats & Information Card */}
      <div className="px-5 pb-5 pt-1.5 border-b border-neutral-200 bg-white">
        {!isEditing ? (
          <div id="profile-bio-summary" className="flex flex-col">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="font-display font-medium text-xl tracking-tight text-neutral-900 flex items-center gap-1.5 leading-none">
                {targetUser.name}
                {isVerifiedCreator && <span className="text-blue-500 text-sm">✓</span>}
              </h2>

            </div>
            <p className="font-mono text-xs text-neutral-400 mt-1">
              @{targetUser.username}
            </p>

            <p className="font-sans text-xs md:text-sm text-neutral-700 leading-relaxed mt-3.5 whitespace-pre-wrap">
              {targetUser.bio}
            </p>

            {/* Micro Details (Website, Calendar, etc.) */}
            <div className="flex flex-wrap gap-x-4 gap-y-2 mt-4 text-xs font-sans text-neutral-500 select-none">
              {targetUser.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                  {targetUser.location}
                </span>
              )}
              {targetUser.website && (
                <a 
                  href={`https://${targetUser.website}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-black font-semibold hover:underline"
                >
                  <Globe className="w-3.5 h-3.5 text-neutral-400" />
                  {targetUser.website}
                </a>
              )}
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                Joined {targetUser.joinedDate}
              </span>
            </div>

            {/* Follower demographics metrics */}
            <div className="flex gap-4 mt-5 select-none pt-4 border-t border-neutral-100">
              <div className="flex items-baseline gap-1">
                <span className="font-display font-bold text-sm text-neutral-900">
                  {targetUser.followingCount}
                </span>
                <span className="font-sans text-xs text-neutral-500">
                  following
                </span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="font-display font-bold text-sm text-neutral-900">
                  {targetUser.followersCount}
                </span>
                <span className="font-sans text-xs text-neutral-500">
                  followers
                </span>
              </div>
            </div>

            {/* 5K Followers Milestone Progress for Go Live & Pro Dashboard */}
            {isOwnProfile && (
              <div className="mt-4 p-3.5 bg-gradient-to-r from-neutral-900 to-neutral-800 text-white rounded-xl flex flex-col gap-2.5 shadow-md">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-display font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    {targetUser.followersCount >= 5000 ? '🎉 Creator Status: Unlocked (5K+ Followers)' : `🚀 5K Milestone: ${targetUser.followersCount.toLocaleString()} / 5,000 Followers`}
                  </span>
                  {targetUser.followersCount < 5000 && (
                    <button
                      onClick={() => {
                        const updated = { ...targetUser, followersCount: 5000 };
                        onUpdateUser(updated);
                        if (onTriggerToast) onTriggerToast('🎉 Congratulations! You reached 5,000 followers. Go Live & Professional Dashboard unlocked!', 'success');
                      }}
                      className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-neutral-950 font-display font-bold text-[11px] rounded-lg transition-all cursor-pointer shadow-xs"
                    >
                      Instant 5K Boost
                    </button>
                  )}
                </div>
                {targetUser.followersCount < 5000 && (
                  <div className="w-full bg-neutral-700 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-amber-400 to-emerald-400 h-full transition-all duration-500" 
                      style={{ width: `${Math.min(100, (targetUser.followersCount / 5000) * 100)}%` }}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          /* Profile customization editable forms block */
          <form onSubmit={handleSave} id="profile-edit-form" className="flex flex-col gap-4">
            <div className="flex items-center gap-2 text-xs font-mono text-neutral-400 uppercase tracking-wider font-bold select-none">
              <Sparkles className="w-3.5 h-3.5 text-black" />
              Customize Aesthetics
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="flex flex-col gap-1">
                <label className="font-sans text-xs font-bold text-neutral-500">Preferred Name</label>
                <input 
                  type="text"
                  value={editedName}
                  onChange={(e) => setEditedName(e.target.value)}
                  className="bg-neutral-50 hover:bg-neutral-100/70 focus:bg-white text-xs text-neutral-900 border border-neutral-200 focus:border-neutral-400 focus:outline-none p-2 rounded-xl transition-all"
                  required
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-sans text-xs font-bold text-neutral-500">Website Domain</label>
                <input 
                  type="text"
                  placeholder="e.g. bythex.com/sami"
                  value={editedWebsite}
                  onChange={(e) => setEditedWebsite(e.target.value)}
                  className="bg-neutral-50 hover:bg-neutral-100/70 focus:bg-white text-xs text-neutral-900 border border-neutral-200 focus:border-neutral-400 focus:outline-none p-2 rounded-xl transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="flex flex-col gap-1">
                <label className="font-sans text-xs font-bold text-neutral-500">Geographic Location</label>
                <input 
                  type="text"
                  placeholder="e.g. London, UK"
                  value={editedLocation}
                  onChange={(e) => setEditedLocation(e.target.value)}
                  className="bg-neutral-50 hover:bg-neutral-100/70 focus:bg-white text-xs text-neutral-900 border border-neutral-200 focus:border-neutral-400 focus:outline-none p-2 rounded-xl transition-all"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-sans text-xs font-bold text-neutral-500 font-mono">Avatar Image URL</label>
                <input 
                  type="text"
                  value={editedAvatar}
                  onChange={(e) => setEditedAvatar(e.target.value)}
                  className="bg-neutral-50 hover:bg-neutral-100/70 focus:bg-white text-xs text-neutral-900 border border-neutral-200 focus:border-neutral-400 focus:outline-none p-2 rounded-xl transition-all font-mono"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-sans text-xs font-bold text-neutral-500 font-mono">Banner Image URL</label>
              <input 
                type="text"
                value={editedBanner}
                onChange={(e) => setEditedBanner(e.target.value)}
                className="bg-neutral-50 hover:bg-neutral-100/70 focus:bg-white text-xs text-neutral-900 border border-neutral-200 focus:border-neutral-400 focus:outline-none p-2 rounded-xl transition-all font-mono"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-sans text-xs font-bold text-neutral-500">Personal Biography (Bio)</label>
              <textarea 
                value={editedBio}
                onChange={(e) => setEditedBio(e.target.value)}
                rows={3}
                className="bg-neutral-50 hover:bg-neutral-100/70 focus:bg-white text-xs text-neutral-900 border border-neutral-200 focus:border-neutral-400 focus:outline-none p-2 rounded-xl transition-all font-sans resize-none"
              />
            </div>

            <button
              type="submit"
              id="btn-profile-save"
              className="flex items-center justify-center gap-1.5 bg-black hover:bg-neutral-800 text-white font-sans text-xs font-bold uppercase tracking-wider py-2.5 px-4 rounded-xl cursor-pointer self-start transition-all"
            >
              <Check className="w-4 h-4" />
              Commit Updates
            </button>
          </form>
        )}
      </div>

      {/* Go Live Modal */}
      {isGoLiveOpen && (
        <GoLiveModal
          isOpen={isGoLiveOpen}
          onClose={() => setIsGoLiveOpen(false)}
          currentUser={currentUser}
          triggerToast={(msg, type) => {}}
        />
      )}

      {/* 4. Display of User's Personal Broadcasts list */}
      {isOwnProfile && (
        <div id="profile-composer" className="bg-white p-5 border-b border-neutral-200">
          <form onSubmit={handleSubmit} className="flex gap-4">
            <img 
              src={currentUser.avatar} 
              alt={currentUser.name} 
              className="w-11 h-11 rounded-full object-cover border border-neutral-200/50 flex-shrink-0"
              referrerPolicy="no-referrer"
            />
            <div className="flex-grow flex flex-col gap-3">
              <textarea
                placeholder="What's on your mind? (Go live or pick videos from phone storage)"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={3}
                className="w-full text-sm text-neutral-900 placeholder-neutral-400 focus:outline-none resize-none font-sans py-1 leading-relaxed"
              />
              {image && (
                <div className="relative w-full h-32 rounded-lg overflow-hidden border border-neutral-200">
                  <img src={image} alt="preview" className="w-full h-full object-cover" />
                  <button type="button" onClick={() => setImage(undefined)} className="absolute top-2 right-2 p-1 bg-black/50 rounded-full text-white"><X className="w-3 h-3"/></button>
                </div>
              )}
              {videoUrl && (
                <div className="relative w-full h-32 rounded-lg overflow-hidden border border-neutral-200 bg-black flex items-center justify-center">
                  <video src={videoUrl} className="w-full h-full object-cover" controls />
                  <button type="button" onClick={() => setVideoUrl(undefined)} className="absolute top-2 right-2 p-1 bg-black/50 rounded-full text-white"><X className="w-3 h-3"/></button>
                </div>
              )}

              {/* Music Sync Options Panel */}
              {showMusicSyncPicker && (
                <div className="p-3.5 bg-purple-50/70 rounded-xl border border-purple-200/60 space-y-2.5 animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-xs text-purple-900 flex items-center gap-1.5">
                      <Music className="w-3.5 h-3.5 text-purple-600" /> Attach & Sync Music Track
                    </span>
                    <button type="button" onClick={() => setShowMusicSyncPicker(false)} className="text-xs text-purple-700 hover:underline">Close</button>
                  </div>
                  <select
                    value={selectedMusic}
                    onChange={(e) => setSelectedMusic(e.target.value)}
                    className="w-full p-2 bg-white border border-purple-200 rounded-lg text-xs font-medium text-neutral-800 focus:outline-none"
                  >
                    <option value="">No background music</option>
                    {POPULAR_TRACKS.map(track => (
                      <option key={track} value={track}>🎵 {track}</option>
                    ))}
                  </select>
                  {selectedMusic && (
                    <div className="space-y-1 pt-1">
                      <div className="flex justify-between text-[11px] text-purple-900 font-medium">
                        <span>Beat Sync Drop Offset</span>
                        <span className="font-mono font-bold text-purple-700">+{musicSyncOffset.toFixed(1)}s</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={10}
                        step={0.5}
                        value={musicSyncOffset}
                        onChange={(e) => setMusicSyncOffset(parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-purple-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                      />
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-neutral-100">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (targetUser.followersCount >= 5000) {
                        setIsGoLiveOpen(true);
                      } else {
                        const msg = `🔒 5K Followers Required: You currently have ${targetUser.followersCount.toLocaleString()} followers. Reach 5,000 followers to Go Live!`;
                        if (onTriggerToast) onTriggerToast(msg, 'alert');
                        else alert(msg);
                      }
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-display font-bold transition-colors cursor-pointer border ${
                      targetUser.followersCount >= 5000
                        ? 'bg-red-50 hover:bg-red-100 text-red-700 border-red-200'
                        : 'bg-neutral-100 text-neutral-500 border-neutral-200'
                    }`}
                  >
                    <Radio className={`w-3.5 h-3.5 ${targetUser.followersCount >= 5000 ? 'animate-pulse text-red-600' : 'text-neutral-400'}`} />
                    <span>{targetUser.followersCount >= 5000 ? 'Go Live' : '🔒 Go Live (5K req)'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMusicSyncPicker(!showMusicSyncPicker)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-display font-bold transition-colors cursor-pointer border ${
                      selectedMusic 
                        ? 'bg-purple-600 text-white border-purple-700 shadow-sm' 
                        : 'bg-purple-50 hover:bg-purple-100 text-purple-800 border-purple-200'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    <span>{selectedMusic ? 'Music Synced' : 'Sync Music'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="text-neutral-500 hover:text-black p-2" title="Add Photo">
                    <ImageIcon className="w-5 h-5"/>
                  </button>
                  <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*,video/*" className="hidden" />
                  <input type="file" ref={phoneVideoInputRef} onChange={handleFileChange} accept="video/*" className="hidden" />
                  <button type="submit" className="bg-black text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-neutral-800 cursor-pointer">Post</button>
                </div>
              </div>
            </div>
          </form>
        </div>
      )}
      <div id="profile-posts-list" className="p-4 md:p-5 flex flex-col gap-1">
        <h3 className="font-display font-bold text-xs text-neutral-400 uppercase tracking-widest mb-3 font-mono">
          {isOwnProfile ? 'My Personal Broadcast Logs' : `${targetUser.name}'s Broadcast Logs`}
        </h3>
        {myPosts.length > 0 ? (
          myPosts.map((post) => (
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
          <div className="text-center py-12 bg-white border border-neutral-200 rounded-2xl select-none">
            <span className="text-2xl">🎛️</span>
            <p className="font-sans text-xs text-neutral-500 mt-2">Symmetric silence.</p>
            <p className="font-sans text-xs text-neutral-400 mt-1">This user's published posts, reposts, and creations will showcase directly on this dial.</p>
          </div>
        )}
      </div>

      {/* 🔮 CUSTOM INTERACTIVE AVATAR MODAL */}
      {showAvatarModal && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowAvatarModal(false)}
        >
          <div 
            className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-xl border border-neutral-100 flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-150">
              <h3 className="font-display font-bold text-sm text-neutral-900 uppercase tracking-wide flex items-center gap-2">
                <Camera className="w-4 h-4 text-neutral-600" />
                Change Profile Photo
              </h3>
              <button 
                onClick={() => setShowAvatarModal(false)}
                className="p-1 rounded-lg hover:bg-neutral-100 text-neutral-400 hover:text-neutral-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 flex flex-col gap-4 overflow-y-auto">
              {/* Drag & Drop uploader area conforming to Guidelines */}
              <div 
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleAvatarDrop}
                className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${
                  dragActive 
                    ? 'border-neutral-900 bg-neutral-50/50' 
                    : 'border-neutral-200 hover:border-neutral-400'
                }`}
              >
                <input
                  id="avatar-file-input"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleAvatarFile(e.target.files[0]);
                    }
                  }}
                  className="hidden"
                />
                <label htmlFor="avatar-file-input" className="cursor-pointer flex flex-col items-center justify-center gap-1.5 focus:outline-none">
                  <UploadCloud className="w-8 h-8 text-neutral-400 animate-pulse" />
                  <span className="font-sans text-xs font-semibold text-neutral-900">Drag profile picture here or click to browse</span>
                  <span className="font-mono text-[9px] text-neutral-400">Supports JPG, PNG, GIF, WebP (automatic base64 storage)</span>
                </label>
              </div>

              {/* Presets Grid */}
              <div className="flex flex-col gap-2">
                <span className="font-mono text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Or select classic builder avatars</span>
                <div className="grid grid-cols-4 gap-2">
                  {AVATAR_PRESETS.map((preset, index) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setEditedAvatar(preset);
                        setIsEditing(true);
                        setShowAvatarModal(false);
                      }}
                      className="relative rounded-full overflow-hidden w-full aspect-square border-2 border-neutral-100 hover:border-black transition-all hover:scale-105 active:scale-95 cursor-pointer"
                    >
                      <img src={preset} alt={`avatar preset ${index}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Direct Input */}
              <div className="flex flex-col gap-1.5 mt-2">
                <span className="font-mono text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Or paste online image URL</span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="https://images.unsplash.com/your-photo..."
                    value={editedAvatar}
                    onChange={(e) => setEditedAvatar(e.target.value)}
                    className="flex-grow bg-neutral-50 p-2 rounded-xl border border-neutral-200 focus:border-neutral-400 focus:outline-none text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(true);
                      setShowAvatarModal(false);
                    }}
                    className="bg-black hover:bg-neutral-800 text-white font-sans text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 🔮 CUSTOM INTERACTIVE BANNER MODAL */}
      {showBannerModal && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowBannerModal(false)}
        >
          <div 
            className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-xl border border-neutral-100 flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-150">
              <h3 className="font-display font-bold text-sm text-neutral-900 uppercase tracking-wide flex items-center gap-2">
                <Camera className="w-4 h-4 text-neutral-600" />
                Change Banner Wallpaper
              </h3>
              <button 
                onClick={() => setShowBannerModal(false)}
                className="p-1 rounded-lg hover:bg-neutral-100 text-neutral-400 hover:text-neutral-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 flex flex-col gap-4 overflow-y-auto">
              {/* Drag & Drop uploader area conforming to Guidelines */}
              <div 
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleBannerDrop}
                className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${
                  dragActive 
                    ? 'border-neutral-900 bg-neutral-50/50' 
                    : 'border-neutral-200 hover:border-neutral-400'
                }`}
              >
                <input
                  id="banner-file-input"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleBannerFile(e.target.files[0]);
                    }
                  }}
                  className="hidden"
                />
                <label htmlFor="banner-file-input" className="cursor-pointer flex flex-col items-center justify-center gap-1.5 focus:outline-none">
                  <UploadCloud className="w-8 h-8 text-neutral-400 animate-pulse" />
                  <span className="font-sans text-xs font-semibold text-neutral-900">Drag banner image here or click to browse</span>
                  <span className="font-mono text-[9px] text-neutral-400">Supports JPG, PNG, GIF, WebP (automatic base64 storage)</span>
                </label>
              </div>

              {/* Presets Grid */}
              <div className="flex flex-col gap-2">
                <span className="font-mono text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Or select aesthetic banner presets</span>
                <div className="grid grid-cols-2 gap-2">
                  {BANNER_PRESETS.map((preset, index) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setEditedBanner(preset);
                        setIsEditing(true);
                        setShowBannerModal(false);
                      }}
                      className="relative rounded-lg overflow-hidden w-full h-12 border border-neutral-150 hover:border-black transition-all hover:scale-103 active:scale-97 cursor-pointer"
                    >
                      <img src={preset} alt={`banner preset ${index}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Direct Input */}
              <div className="flex flex-col gap-1.5 mt-2">
                <span className="font-mono text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Or paste online image URL</span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="https://images.unsplash.com/your-wallpaper..."
                    value={editedBanner}
                    onChange={(e) => setEditedBanner(e.target.value)}
                    className="flex-grow bg-neutral-50 p-2 rounded-xl border border-neutral-200 focus:border-neutral-400 focus:outline-none text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(true);
                      setShowBannerModal(false);
                    }}
                    className="bg-black hover:bg-neutral-800 text-white font-sans text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Professional Dashboard Modal */}
      <ProfessionalDashboardModal
        isOpen={showProDashboard}
        onClose={() => setShowProDashboard(false)}
        currentUser={currentUser}
        onTriggerToast={onTriggerToast || (() => {})}
        onSubscribeVerification={onSubscribeVerification || (() => {})}
      />
    </div>
  );
}
