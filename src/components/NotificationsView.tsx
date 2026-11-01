/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Notification } from '../types';
import { Heart, Repeat2, MessageSquare, UserPlus, AtSign, CheckCheck } from 'lucide-react';

interface NotificationsViewProps {
  notifications: Notification[];
  onMarkAllAsRead: () => void;
  onSimulateNewMessage?: () => void;
  onSimulateNewVideo?: () => void;
}

export default function NotificationsView({
  notifications,
  onMarkAllAsRead,
  onSimulateNewMessage,
  onSimulateNewVideo
}: NotificationsViewProps) {
  
  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'like':
        return <Heart className="w-4 h-4 text-red-500 fill-red-500" />;
      case 'repost':
        return <Repeat2 className="w-4 h-4 text-green-500" />;
      case 'reply':
        return <MessageSquare className="w-4 h-4 text-blue-500" />;
      case 'follow':
        return <UserPlus className="w-4 h-4 text-indigo-500" />;
      case 'mention':
        return <AtSign className="w-4 h-4 text-orange-500" />;
    }
  };

  const hasUnread = notifications.some(n => !n.isRead);

  return (
    <div id="notifications-view-root" className="flex flex-col flex-grow bg-neutral-50/20 max-h-screen overflow-y-auto min-h-screen pb-24">
      {/* Notifications header section */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-md z-10 px-5 py-4 flex items-center justify-between select-none">
        <div className="flex items-center gap-3">
          {/* Mobile Logo on top-left of viewport */}
          <div 
            className="md:hidden flex items-center gap-1.5 cursor-pointer group" 
            onClick={() => {
              document.getElementById('notifications-view-root')?.scrollTo({ top: 0, behavior: 'smooth' });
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
          <span className="md:hidden text-neutral-300 font-light">|</span>

          <h1 className="font-display font-medium text-lg text-neutral-900 tracking-tight">
            System Alerts
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {onSimulateNewMessage && (
            <button
              onClick={onSimulateNewMessage}
              className="px-2.5 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 font-sans text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
              title="Trigger simulated new message notification"
            >
              💬 +1 Message
            </button>
          )}
          {onSimulateNewVideo && (
            <button
              onClick={onSimulateNewVideo}
              className="px-2.5 py-1.5 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-700 font-sans text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
              title="Trigger simulated new video post notification"
            >
              🎥 +1 Video
            </button>
          )}
          {hasUnread && (
            <button
              id="btn-mark-all-read"
              onClick={onMarkAllAsRead}
              className="flex items-center gap-1.5 font-sans text-xs font-bold text-neutral-600 hover:text-black hover:underline cursor-pointer"
            >
              <CheckCheck className="w-4 h-4" />
              Mark all read
            </button>
          )}
        </div>
      </header>

      {/* Notifications list feed */}
      <div className="p-4 md:p-5 flex flex-col gap-3">
        {notifications.length > 0 ? (
          notifications.map((notification) => {
            return (
              <div
                key={notification.id}
                id={`notification-node-${notification.id}`}
                className={`flex gap-4 p-4.5 rounded-2xl transition-all ${
                  notification.isRead 
                    ? 'bg-white shadow-xs' 
                    : 'bg-neutral-50 shadow-sm font-medium'
                }`}
              >
                {/* Visual marker of the action */}
                <div className="flex-shrink-0 mt-1">
                  <div className="p-2 rounded-xl bg-neutral-100 flex items-center justify-center">
                    {getNotificationIcon(notification.type)}
                  </div>
                </div>

                {/* Main feedback body details */}
                <div className="flex-grow min-w-0">
                  <div className="flex items-center gap-2">
                    <img 
                      src={notification.fromUser.avatar} 
                      alt={notification.fromUser.name} 
                      className="w-7 h-7 rounded-full object-cover border border-neutral-200"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex items-center gap-1 wrap">
                      <span className="font-sans text-xs font-bold text-neutral-950">
                        {notification.fromUser.name}
                      </span>
                      <span className="font-mono text-[10px] text-neutral-400">
                        @{notification.fromUser.username}
                      </span>
                    </div>
                  </div>

                  {/* Descriptive text output of what was triggered */}
                  <p className="font-sans text-xs text-neutral-700 mt-2 leading-relaxed">
                    {notification.type === 'like' && 'liked your broadcast topic:'}
                    {notification.type === 'repost' && 'reposted your thought system:'}
                    {notification.type === 'reply' && 'replied to your thread:'}
                    {notification.type === 'follow' && 'began following you on bythex.'}
                    {notification.type === 'mention' && 'tagged your account in conversational scope:'}
                  </p>

                  {/* Context block display of the post if available */}
                  {(notification.targetPostContent || notification.targetCommentContent) && (
                    <div className="bg-neutral-50 border border-neutral-100 hover:border-neutral-200 transition-colors p-3 rounded-xl mt-2 select-none">
                      <p className="font-sans text-xs text-neutral-500 italic line-clamp-2">
                        "{notification.targetPostContent || notification.targetCommentContent}"
                      </p>
                    </div>
                  )}

                  <span className="font-mono text-[9px] text-neutral-400 mt-2 block">
                    {notification.createdAt}
                  </span>
                </div>

                {/* Unread marker bar */}
                {!notification.isRead && (
                  <span className="w-2.5 h-2.5 bg-black rounded-full flex-shrink-0 self-center" />
                )}
              </div>
            );
          })
        ) : (
          <div className="text-center py-16 bg-white border border-neutral-200 rounded-2xl">
            <span className="text-3xl">🪶</span>
            <p className="font-display font-medium text-neutral-600 mt-2">Perfect silence</p>
            <p className="font-sans text-xs text-neutral-400 mt-1">When users interact with your shares, notifications appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
