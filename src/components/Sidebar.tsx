/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Home, Search, Bell, Mail, Bookmark, User, PenSquare, Eye, LogOut, Moon, Sun, History } from 'lucide-react';
import { ActiveTab, User as UserType } from '../types';
import { motion } from 'motion/react';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  currentUser: UserType;
  unreadMessagesCount: number;
  unreadNotificationsCount: number;
  darkMode: boolean;
  toggleDarkMode: () => void;
  onLogout?: () => void;
  isCompact?: boolean;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  currentUser,
  unreadMessagesCount,
  unreadNotificationsCount,
  darkMode,
  toggleDarkMode,
  onLogout,
  isCompact = false
}: SidebarProps) {
  
  const navItems = [
    { id: 'tab-home', tab: 'home' as ActiveTab, label: 'Home', icon: Home, badge: 0 },
    { id: 'tab-explore', tab: 'explore' as ActiveTab, label: 'Explore', icon: Search, badge: 0 },
    { id: 'tab-notifications', tab: 'notifications' as ActiveTab, label: 'Notifications', icon: Bell, badge: unreadNotificationsCount },
    { id: 'tab-activity', tab: 'activity' as ActiveTab, label: 'Activity', icon: History, badge: 0 },
    { id: 'tab-messages', tab: 'messages' as ActiveTab, label: 'Messages', icon: Mail, badge: unreadMessagesCount },
    { id: 'tab-bookmarks', tab: 'bookmarks' as ActiveTab, label: 'Bookmarks', icon: Bookmark, badge: 0 },
    { id: 'tab-profile', tab: 'profile' as ActiveTab, label: 'Profile', icon: User, badge: 0 }
  ];

  return (
    <aside id="main-sidebar" className={`flex flex-col h-screen sticky top-0 bg-white justify-between select-none border-r border-neutral-200 transition-all duration-300 ${
      isCompact ? 'col-span-1 w-20 px-2.5 py-6 items-center' : 'col-span-3 px-4 py-6 justify-between'
    }`}>
      {/* Top Section */}
      <div className={`flex flex-col ${isCompact ? 'items-center gap-6 w-full' : 'gap-8'}`}>
        {/* Brand Logo */}
        <div id="sidebar-logo-container" className={`flex items-center cursor-pointer group ${isCompact ? 'justify-center w-10 px-0' : 'gap-3 px-3'}`} onClick={() => setActiveTab('home')}>
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-neutral-900 to-black text-white flex items-center justify-center font-display font-black text-xl tracking-tighter shadow-sm overflow-hidden group-hover:scale-105 transition-transform flex-shrink-0 border border-neutral-700">
            <span className="z-10 relative text-2xl">B</span>
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-neutral-800 via-neutral-950 to-neutral-950 opacity-100" />
            <div className="absolute inset-[1px] rounded-[10px] border border-white/10 pointer-events-none" />
          </div>
          {!isCompact && (
            <div className="flex flex-col leading-none">
              <span className="font-display font-bold text-lg tracking-tight text-black flex items-center gap-1">
                bythex
                <span className="w-1.5 h-1.5 bg-neutral-950 rounded-full" />
              </span>
              <span className="font-mono text-[10px] text-neutral-500 tracking-wider uppercase font-semibold">System</span>
            </div>
          )}
        </div>

        {/* Navigation Items */}
        <nav id="sidebar-nav" className={`flex flex-col gap-1.5 ${isCompact ? 'w-full items-center' : ''}`}>
          {navItems.map((item) => {
            const isActive = activeTab === item.tab;
            const Icon = item.icon;
            
            return (
              <button
                key={item.tab}
                id={item.id}
                onClick={() => setActiveTab(item.tab)}
                className={`relative flex items-center transition-all duration-200 cursor-pointer ${
                  isCompact 
                    ? 'justify-center w-11 h-11 p-0 rounded-xl' 
                    : 'justify-between w-full p-3.5 rounded-xl'
                } ${
                  isActive 
                    ? 'bg-neutral-900 text-white font-medium shadow-sm' 
                    : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
                }`}
                title={isCompact ? item.label : undefined}
              >
                <div className={`flex items-center ${isCompact ? 'justify-center' : 'gap-3.5'}`}>
                  <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-white' : 'text-neutral-500'}`} />
                  {!isCompact && (
                    <span className="font-sans text-sm md:text-base tracking-tight font-medium">
                      {item.label}
                    </span>
                  )}
                </div>
                
                {/* Badge indication */}
                {item.badge > 0 && (
                  isCompact ? (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-black border border-white text-[8px] font-mono leading-none text-white font-bold px-1 select-none shadow-xs">
                      {item.badge}
                    </span>
                  ) : (
                    <span className={`flex items-center justify-center min-w-5 h-5 text-[10px] font-mono font-bold rounded-full px-1.5 ${
                      isActive ? 'bg-white text-black' : 'bg-neutral-900 text-white'
                    }`}>
                      {item.badge}
                    </span>
                  )
                )}
                
                {isActive && !isCompact && (
                  <motion.div 
                    layoutId="active-indicator"
                    className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-white rounded-r-md"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section */}
      <div className={`flex flex-col gap-2 ${isCompact ? 'items-center' : ''}`}>
        <button
          onClick={toggleDarkMode}
          className={`flex items-center justify-center p-3 rounded-xl transition-all duration-200 cursor-pointer ${
            isCompact ? 'w-11 h-11' : 'w-full gap-3'
          } ${darkMode ? 'bg-neutral-800 text-yellow-400' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'}`}
          title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          {!isCompact && (
            <span className="font-sans text-sm font-medium">
              {darkMode ? 'Light Mode' : 'Dark Mode'}
            </span>
          )}
        </button>
        
        {/* Bottom Profile Anchor */}
        <div 
          id="sidebar-profile-card" 
          onClick={() => setActiveTab('profile')}
          className={`flex items-center hover:bg-neutral-100 transition-colors cursor-pointer border border-transparent hover:border-neutral-200 ${
            isCompact 
              ? 'w-11 h-11 p-0 justify-center rounded-xl flex-shrink-0 relative group' 
              : 'gap-3 p-2.5 rounded-xl'
          }`}
          title={isCompact ? `Profile: @${currentUser.username}` : undefined}
        >
          <div className="relative flex-shrink-0">
            <img 
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-neutral-200"
              referrerPolicy="no-referrer"
            />
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>
          </div>
          {!isCompact && (
            <div className="flex-1 min-w-0 pr-1 text-left">
              <div className="flex items-center gap-1">
                <h4 className="font-sans text-xs font-bold text-neutral-900 truncate">
                  {currentUser.name}
                </h4>
                {currentUser.isVerified && (
                  <span className="inline-block text-[10px] text-blue-500">✓</span>
                )}
              </div>
              <p className="font-mono text-[10px] text-neutral-400 truncate">
                @{currentUser.username}
              </p>
            </div>
          )}
          {!isCompact && onLogout && (
            <button
              id="btn-sidebar-logout"
              onClick={(e) => {
                e.stopPropagation();
                onLogout();
              }}
              className="p-2 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
              title="Log out from workspace"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}

          {/* Floating compact logout trigger tooltip */}
          {isCompact && onLogout && (
            <button
              id="btn-sidebar-logout-compact"
              onClick={(e) => {
                e.stopPropagation();
                onLogout();
              }}
              className="absolute -top-12 left-1/2 -translate-x-1/2 hidden group-hover:flex p-2 bg-neutral-900 hover:bg-rose-600 text-white rounded-xl shadow-lg transition-all cursor-pointer z-50 text-xs border border-neutral-800"
              title="Log out from workspace"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
