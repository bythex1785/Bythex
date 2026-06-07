/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User, Post } from '../types';
import PostCard from './PostCard';
import { Calendar, Globe, MapPin, Edit3, Save, X, Sparkles, Check, Mail, LogOut } from 'lucide-react';
import { motion } from 'motion/react';

interface ProfileViewProps {
  currentUser: User;
  profileUser?: User; // optionally view another user's profile
  onUpdateUser: (updatedUser: User) => void;
  myPosts: Post[];
  onLike: (postId: string) => void;
  onRepost: (postId: string) => void;
  onBookmark: (postId: string) => void;
  onAddComment: (postId: string, content: string) => void;
  isFollowing?: boolean;
  onToggleFollow?: (userId: string) => void;
  onStartMessage?: (userId: string) => void;
  onViewProfile?: (userId: string) => void;
  onLogout?: () => void;
  onSharePhotoInDM?: (recipientId: string, imageUrl: string, messageText: string) => void;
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
  isFollowing = false,
  onToggleFollow,
  onStartMessage,
  onViewProfile,
  onLogout,
  onSharePhotoInDM
}: ProfileViewProps) {
  const targetUser = profileUser || currentUser;
  const isOwnProfile = targetUser.id === currentUser.id;

  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(currentUser.name);
  const [editedBio, setEditedBio] = useState(currentUser.bio);
  const [editedWebsite, setEditedWebsite] = useState(currentUser.website || '');
  const [editedLocation, setEditedLocation] = useState(currentUser.location || '');
  const [editedBanner, setEditedBanner] = useState(currentUser.banner);
  const [editedAvatar, setEditedAvatar] = useState(currentUser.avatar);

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
    <div id="profile-view-root" className="flex flex-col flex-grow border-r border-neutral-200 bg-neutral-50/10 max-h-screen overflow-y-auto min-h-screen pb-24">
      {/* 1. Header Navigation Banner */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-neutral-200 z-10 px-5 py-4 flex items-center justify-between select-none">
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
              {targetUser.isVerified && <span className="text-blue-500 text-xs">✓</span>}
              {(targetUser.isActive || targetUser.activeStatus === 'active') && (
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse inline-block" title="Online now"></span>
              )}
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
        <div className="h-44 md:h-52 bg-neutral-200 overflow-hidden relative border-b border-neutral-100">
          <img 
            src={targetUser.banner} 
            alt="Profile banner"
            className="w-full h-full object-cover select-none"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Floating Avatar */}
        <div className="absolute top-28 md:top-36 left-5">
          <div className="relative inline-block">
            <img 
              src={targetUser.avatar} 
              alt="Profile avatar"
              className="w-24 h-24 md:w-28 md:h-28 rounded-full object-cover border-4 border-white bg-white ring-1 ring-neutral-200 shadow-sm"
              referrerPolicy="no-referrer"
            />
            <span className={`absolute bottom-1 right-1 w-5.5 h-5.5 border-4 border-white rounded-full ${
              targetUser.isActive || targetUser.activeStatus === 'active'
                ? 'bg-green-500'
                : targetUser.activeStatus === 'away'
                  ? 'bg-amber-400'
                  : 'bg-neutral-300'
            }`} title={targetUser.isActive || targetUser.activeStatus === 'active' ? "Online Now" : targetUser.activeStatus === 'away' ? "Away" : "Offline"}></span>
          </div>
        </div>

        {/* Action Button Edit/Save or Follow/Message */}
        <div className="flex justify-end p-4 gap-2 select-none">
          {isOwnProfile ? (
            !isEditing ? (
              <>
                <button
                  id="btn-edit-profile-trigger"
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 border border-neutral-300 hover:border-black text-xs font-semibold px-4 py-2 rounded-xl transition-all cursor-pointer text-neutral-800 hover:text-black bg-white"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit Aesthetics
                </button>
                {onLogout && (
                  <button
                    id="btn-profile-logout"
                    onClick={onLogout}
                    className="flex items-center gap-2 border border-neutral-300 hover:border-rose-600 hover:text-rose-600 hover:bg-rose-50 text-xs font-semibold px-4 py-2 rounded-xl transition-all cursor-pointer text-neutral-600 bg-white"
                    title="Sign out from session"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Log Out
                  </button>
                )}
              </>
            ) : (
              <div className="flex gap-2">
                <button
                  id="btn-edit-profile-cancel"
                  onClick={handleCancel}
                  className="flex items-center gap-1.5 border border-neutral-300 hover:border-red-500 hover:text-red-500 text-xs font-semibold px-3.5 py-2 rounded-xl transition-all cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Cancel
                </button>
              </div>
            )
          ) : (
            <div className="flex gap-2">
              <motion.button
                id="btn-profile-follow-toggle"
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 450, damping: 15 }}
                onClick={() => onToggleFollow && onToggleFollow(targetUser.id)}
                className={`flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl transition-all cursor-pointer border ${
                  isFollowing
                    ? 'bg-neutral-100 hover:bg-neutral-250 text-neutral-800 border-neutral-300'
                    : 'bg-black hover:bg-neutral-800 text-white border-black'
                }`}
              >
                {isFollowing ? 'Following' : 'Follow'}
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
                {targetUser.isVerified && <span className="text-blue-500 text-sm">✓</span>}
              </h2>
              {targetUser.isActive || targetUser.activeStatus === 'active' ? (
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-200/40">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                  Active now
                </span>
              ) : targetUser.activeStatus === 'away' ? (
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200/40">
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full"></span>
                  Away
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded-full border border-neutral-200/40">
                  <span className="w-1.5 h-1.5 bg-neutral-300 rounded-full"></span>
                  Offline
                </span>
              )}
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

      {/* 4. Display of User's Personal Broadcasts list */}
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
    </div>
  );
}
