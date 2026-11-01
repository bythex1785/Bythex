/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Home, Search, Bell, Mail, Bookmark, User, PenSquare, Eye, LogOut, Moon, Sun, History, Play, Tv, Settings, Wifi, Wallet, Sparkles, BarChart3 } from 'lucide-react';
import { ActiveTab, User as UserType } from '../types';
import { motion } from 'motion/react';
import { AppLogo } from './AppLogo';
import { PWAInstallButton } from './PWAInstallButton';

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
  onOpenSettings?: () => void;
  onOpenMpesaBundles?: () => void;
  onOpenSendMoney?: () => void;
  isFreeMode?: boolean;
  onToggleFreeMode?: () => void;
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
  isCompact = false,
  onOpenSettings,
  onOpenMpesaBundles,
  onOpenSendMoney,
  isFreeMode,
  onToggleFreeMode
}: SidebarProps) {
  
  const navItems = [
    { id: 'tab-home', tab: 'home' as ActiveTab, label: 'Home', icon: Home, badge: 0 },
    { id: 'tab-explore', tab: 'explore' as ActiveTab, label: 'Explore', icon: Search, badge: 0 },
    { id: 'tab-watch', tab: 'watch' as ActiveTab, label: 'Watch', icon: Tv, badge: 0 },
    { id: 'tab-notifications', tab: 'notifications' as ActiveTab, label: 'Notifications', icon: Bell, badge: unreadNotificationsCount },
    { id: 'tab-activity', tab: 'activity' as ActiveTab, label: 'Activity', icon: History, badge: 0 },
    { id: 'tab-analytics', tab: 'analytics' as ActiveTab, label: 'Analytics', icon: BarChart3, badge: 0 },
    { id: 'tab-messages', tab: 'messages' as ActiveTab, label: 'Messages', icon: Mail, badge: unreadMessagesCount },
    { id: 'tab-bookmarks', tab: 'bookmarks' as ActiveTab, label: 'Bookmarks', icon: Bookmark, badge: 0 },
    { id: 'tab-profile', tab: 'profile' as ActiveTab, label: 'Profile', icon: User, badge: 0 }
  ];

  return (
    <aside id="main-sidebar" className={`flex flex-col h-screen sticky top-0 bg-white justify-between select-none transition-all duration-300 ${
      isCompact ? 'col-span-1 w-20 px-2.5 py-6 items-center' : 'col-span-3 px-4 py-6 justify-between'
    }`}>
      {/* Top Section */}
      <div className={`flex flex-col ${isCompact ? 'items-center gap-6 w-full' : 'gap-8'}`}>
        {/* Brand Logo */}
        <div id="sidebar-logo-container" className={`flex items-center cursor-pointer group ${isCompact ? 'justify-center w-10 px-0' : 'px-1'}`} onClick={() => setActiveTab('home')} title="Bythex Home">
          <AppLogo variant={isCompact ? 'icon' : 'full'} size="md" />
        </div>

        {/* Navigation Items */}
        <nav id="sidebar-nav" className={`flex flex-col gap-1.5 ${isCompact ? 'w-full items-center' : ''}`}>
          {navItems.map((item) => {
            const isActive = activeTab === item.tab;
            const Icon = item.icon;
            
            return (
              <div key={item.tab} className={item.tab === 'watch' && !isCompact ? 'flex items-center gap-1.5 w-full' : 'w-full'}>
                <button
                  id={item.id}
                  onClick={() => setActiveTab(item.tab)}
                  className={`relative flex items-center transition-all duration-200 cursor-pointer ${
                    item.tab === 'watch' && !isCompact ? 'flex-1' : ''
                  } ${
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
                {item.tab === 'watch' && !isCompact && (
                  <div className="flex gap-1.5 flex-shrink-0">
                    <button
                      onClick={() => onOpenSendMoney ? onOpenSendMoney() : alert('Send Money')}
                      title="Send & Receive Money (M-Pesa / Bank)"
                      className="p-3.5 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition-colors cursor-pointer border border-emerald-200 bg-emerald-50/40 flex items-center justify-center font-medium gap-1 text-xs"
                    >
                      <Wallet className="w-4 h-4" />
                      <span className="hidden xl:inline">Wallet</span>
                    </button>
                    <button
                      onClick={() => onOpenMpesaBundles ? onOpenMpesaBundles() : alert('M-Pesa Bundles')}
                      title="Buy Bundles (M-Pesa)"
                      className="p-3.5 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition-colors cursor-pointer border border-emerald-200 bg-emerald-50/40 flex items-center justify-center font-medium gap-1 text-xs"
                    >
                      <Wifi className="w-4 h-4" />
                      <span className="hidden xl:inline">Bundles</span>
                    </button>
                    <button
                      onClick={() => onToggleFreeMode ? onToggleFreeMode() : alert('Free Mode')}
                      title="Toggle Free Mode Key"
                      className={`p-3.5 rounded-xl transition-all cursor-pointer border flex items-center justify-center font-bold gap-1 text-xs ${
                        isFreeMode
                          ? 'bg-amber-400 text-neutral-950 border-amber-300 shadow-md animate-pulse'
                          : 'text-amber-600 hover:text-amber-700 hover:bg-amber-50 border-amber-200 bg-amber-50/40'
                      }`}
                    >
                      <Sparkles className="w-4 h-4" />
                      <span className="hidden xl:inline">{isFreeMode ? 'Free: ON' : 'Free Mode'}</span>
                    </button>
                    <button
                      onClick={() => onOpenSettings ? onOpenSettings() : alert('Settings')}
                      title="Settings"
                      className="p-3.5 text-neutral-500 hover:text-black hover:bg-neutral-100 rounded-xl transition-colors cursor-pointer border border-neutral-200 flex items-center justify-center"
                    >
                      <Settings className="w-5 h-5" />
                    </button>
                  </div>
                )}
                {item.tab === 'watch' && isCompact && (
                  <div className="flex flex-col gap-1.5 mt-1.5">
                    <button
                      onClick={() => onOpenSendMoney ? onOpenSendMoney() : alert('Send Money')}
                      title="Send & Receive Money"
                      className="p-2.5 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition-colors cursor-pointer flex items-center justify-center w-11 border border-emerald-200 bg-emerald-50/40"
                    >
                      <Wallet className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onOpenMpesaBundles ? onOpenMpesaBundles() : alert('M-Pesa Bundles')}
                      title="Buy Bundles (M-Pesa)"
                      className="p-2.5 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition-colors cursor-pointer flex items-center justify-center w-11 border border-emerald-200 bg-emerald-50/40"
                    >
                      <Wifi className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onToggleFreeMode ? onToggleFreeMode() : alert('Free Mode')}
                      title="Toggle Free Mode Key"
                      className={`p-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center w-11 border ${
                        isFreeMode
                          ? 'bg-amber-400 text-neutral-950 border-amber-300 shadow-md animate-pulse'
                          : 'text-amber-600 hover:text-amber-700 hover:bg-amber-50 border-amber-200 bg-amber-50/40'
                      }`}
                    >
                      <Sparkles className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onOpenSettings ? onOpenSettings() : alert('Settings')}
                      title="Settings"
                      className="p-2.5 text-neutral-500 hover:text-black hover:bg-neutral-100 rounded-xl transition-colors cursor-pointer flex items-center justify-center w-11 border border-neutral-200"
                    >
                      <Settings className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section */}
      <div className={`flex flex-col gap-2 ${isCompact ? 'items-center' : ''}`}>
        <PWAInstallButton variant={isCompact ? 'compact' : 'sidebar'} className="mb-0.5" />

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
