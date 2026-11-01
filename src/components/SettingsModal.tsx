import React, { useState } from 'react';
import { X, Bell, Shield, Moon, Sun, Sliders, Database, Sparkles, Check, Monitor, LogOut, Languages, Ban, FileText, Lock, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User } from '../types';
import { MOCK_USERS } from '../data/mockData';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  triggerToast: (message: string, type: 'success' | 'heart') => void;
  onLogout?: () => void;
}

export function SettingsModal({ isOpen, onClose, currentUser, triggerToast, onLogout }: SettingsModalProps) {
  const [pushNotifs, setPushNotifs] = useState(true);
  const [emailDigest, setEmailDigest] = useState(false);
  const [feedAlgorithm, setFeedAlgorithm] = useState<'chronological' | 'algorithmic'>('chronological');
  const [privateAccount, setPrivateAccount] = useState(false);
  const [twoFactorAuth, setTwoFactorAuth] = useState(false);
  const [allowDmsFromEveryone, setAllowDmsFromEveryone] = useState(true);
  const [profileDiscoverability, setProfileDiscoverability] = useState(true);
  const [darkModePref, setDarkModePref] = useState<'light' | 'dark' | 'system'>('light');
  const [showPolicy, setShowPolicy] = useState(false);
  const [preferredLanguage, setPreferredLanguage] = useState<string>(() => {
    return localStorage.getItem('bythex_language_preference') || 'English';
  });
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

  const handleUnblock = (userId: string) => {
    const updated = blockedUserIds.filter(id => id !== userId);
    setBlockedUserIds(updated);
    localStorage.setItem('bythex_blocked_users', JSON.stringify(updated));
    triggerToast('User unblocked successfully', 'success');
  };

  const getBlockedUserDetails = (userId: string) => {
    const allMock = Object.values(MOCK_USERS);
    const found = allMock.find(u => u.id === userId || u.username === userId);
    if (found) return found;
    return {
      id: userId,
      name: userId,
      username: userId,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
      isVerified: false
    };
  };

  if (!isOpen) return null;

  const handleSave = () => {
    localStorage.setItem('bythex_language_preference', preferredLanguage);
    triggerToast('Settings updated successfully!', 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-white rounded-2xl shadow-2xl border border-neutral-200 w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between bg-neutral-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-neutral-900 text-white flex items-center justify-center font-display font-bold text-xs">
              ⚙️
            </div>
            <div>
              <h2 className="font-display font-bold text-neutral-900 text-base">Application Settings</h2>
              <p className="font-sans text-xs text-neutral-500">Manage your preferences and workspace configuration</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-600 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content body */}
        <div className="p-6 overflow-y-auto flex flex-col gap-6 font-sans">
          {/* Policy & Terms Quick Link */}
          <div className="p-4 bg-indigo-50/70 border border-indigo-200 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-display font-bold text-xs text-neutral-900">Bythex App Policy & Terms</h4>
                <p className="text-[11px] text-neutral-600">Review privacy, data security, and user guidelines</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowPolicy(true)}
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-display text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer shrink-0"
            >
              View Policy
            </button>
          </div>

          {/* Feed & Algorithm */}
          <div className="flex flex-col gap-3">
            <h3 className="font-mono text-xs uppercase tracking-wider text-neutral-400 font-semibold flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" /> Feed & Content Algorithm
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFeedAlgorithm('chronological')}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-1 ${
                  feedAlgorithm === 'chronological'
                    ? 'border-neutral-900 bg-neutral-50 ring-1 ring-neutral-900'
                    : 'border-neutral-200 hover:border-neutral-300'
                }`}
              >
                <span className="font-display font-bold text-xs text-neutral-900">Latest Chronological</span>
                <span className="text-[11px] text-neutral-500">See posts in exact order they were published.</span>
              </button>

              <button
                type="button"
                onClick={() => setFeedAlgorithm('algorithmic')}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-1 ${
                  feedAlgorithm === 'algorithmic'
                    ? 'border-neutral-900 bg-neutral-50 ring-1 ring-neutral-900'
                    : 'border-neutral-200 hover:border-neutral-300'
                }`}
              >
                <span className="font-display font-bold text-xs text-neutral-900">Top Trending</span>
                <span className="text-[11px] text-neutral-500">Ranked by engagement, likes, and replies.</span>
              </button>
            </div>
          </div>

          {/* Notifications */}
          <div className="flex flex-col gap-3">
            <h3 className="font-mono text-xs uppercase tracking-wider text-neutral-400 font-semibold flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5" /> Notifications
            </h3>
            <div className="flex flex-col gap-2.5">
              <label className="flex items-center justify-between p-3 rounded-xl border border-neutral-200 hover:bg-neutral-50/50 cursor-pointer transition-colors">
                <div className="flex flex-col">
                  <span className="font-display font-medium text-xs text-neutral-900">Push Notifications</span>
                  <span className="text-[11px] text-neutral-500">Receive instant alerts when someone likes or replies</span>
                </div>
                <input
                  type="checkbox"
                  checked={pushNotifs}
                  onChange={(e) => setPushNotifs(e.target.checked)}
                  className="w-4 h-4 accent-neutral-900 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl border border-neutral-200 hover:bg-neutral-50/50 cursor-pointer transition-colors">
                <div className="flex flex-col">
                  <span className="font-display font-medium text-xs text-neutral-900">Weekly Email Digest</span>
                  <span className="text-[11px] text-neutral-500">Summary of top posts and follower highlights</span>
                </div>
                <input
                  type="checkbox"
                  checked={emailDigest}
                  onChange={(e) => setEmailDigest(e.target.checked)}
                  className="w-4 h-4 accent-neutral-900 rounded cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Privacy & Security */}
          <div className="flex flex-col gap-3">
            <h3 className="font-mono text-xs uppercase tracking-wider text-neutral-400 font-semibold flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" /> Privacy & Security
            </h3>
            <div className="flex flex-col gap-2.5">
              <label className="flex items-center justify-between p-3 rounded-xl border border-neutral-200 hover:bg-neutral-50/50 cursor-pointer transition-colors">
                <div className="flex flex-col">
                  <span className="font-display font-medium text-xs text-neutral-900">Private Account Mode</span>
                  <span className="text-[11px] text-neutral-500">Only approved followers can view your posts and stories</span>
                </div>
                <input
                  type="checkbox"
                  checked={privateAccount}
                  onChange={(e) => setPrivateAccount(e.target.checked)}
                  className="w-4 h-4 accent-neutral-900 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl border border-neutral-200 hover:bg-neutral-50/50 cursor-pointer transition-colors">
                <div className="flex flex-col">
                  <span className="font-display font-medium text-xs text-neutral-900">Two-Factor Authentication (2FA)</span>
                  <span className="text-[11px] text-neutral-500">Require security code verification on new sign-ins</span>
                </div>
                <input
                  type="checkbox"
                  checked={twoFactorAuth}
                  onChange={(e) => setTwoFactorAuth(e.target.checked)}
                  className="w-4 h-4 accent-neutral-900 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl border border-neutral-200 hover:bg-neutral-50/50 cursor-pointer transition-colors">
                <div className="flex flex-col">
                  <span className="font-display font-medium text-xs text-neutral-900">Allow Direct Messages from Everyone</span>
                  <span className="text-[11px] text-neutral-500">When disabled, only accounts you follow can message you</span>
                </div>
                <input
                  type="checkbox"
                  checked={allowDmsFromEveryone}
                  onChange={(e) => setAllowDmsFromEveryone(e.target.checked)}
                  className="w-4 h-4 accent-neutral-900 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl border border-neutral-200 hover:bg-neutral-50/50 cursor-pointer transition-colors">
                <div className="flex flex-col">
                  <span className="font-display font-medium text-xs text-neutral-900">Profile Discoverability</span>
                  <span className="text-[11px] text-neutral-500">Allow external search engines and users to find your profile</span>
                </div>
                <input
                  type="checkbox"
                  checked={profileDiscoverability}
                  onChange={(e) => setProfileDiscoverability(e.target.checked)}
                  className="w-4 h-4 accent-neutral-900 rounded cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Theme appearance */}
          <div className="flex flex-col gap-3">
            <h3 className="font-mono text-xs uppercase tracking-wider text-neutral-400 font-semibold flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5" /> Appearance Theme
            </h3>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { id: 'light', label: 'Light', icon: Sun },
                { id: 'dark', label: 'Dark', icon: Moon },
                { id: 'system', label: 'System', icon: Monitor },
              ].map((item) => {
                const Icon = item.icon;
                const isSelected = darkModePref === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDarkModePref(item.id as any)}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-neutral-900 bg-neutral-900 text-white font-medium'
                        : 'border-neutral-200 text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-xs font-display">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 0.2 MB Photo Scroll Optimization */}
          <div className="flex flex-col gap-3">
            <h3 className="font-mono text-xs uppercase tracking-wider text-neutral-400 font-semibold flex items-center gap-1.5">
              <span>⚡</span> Photo Scroll & 0.2 MB Compression
            </h3>
            <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-2xl flex items-center justify-between">
              <div className="flex flex-col pr-3">
                <span className="font-display font-bold text-xs text-neutral-900">0.2 MB Ultra-Fast Photo Scroll Mode</span>
                <span className="text-[11px] text-neutral-600 mt-0.5">Automatically compress uploaded photos and stream caches to ~0.2 MB for buttery smooth feed scrolling & zero lag.</span>
              </div>
              <input
                type="checkbox"
                defaultChecked={true}
                className="w-4 h-4 accent-neutral-900 rounded cursor-pointer shrink-0"
              />
            </div>
          </div>

          {/* Language Preference */}
          <div className="flex flex-col gap-3">
            <h3 className="font-mono text-xs uppercase tracking-wider text-neutral-400 font-semibold flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5" /> Language Preference
            </h3>
            <div className="grid grid-cols-3 gap-2.5">
              {['English', 'Spanish', 'French', 'German', 'Swahili', 'Japanese', 'Mandarin', 'Arabic', 'Portuguese'].map((lang) => {
                const isSelected = preferredLanguage === lang;
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setPreferredLanguage(lang)}
                    className={`p-2.5 rounded-xl border text-xs font-display font-medium transition-all cursor-pointer text-center ${
                      isSelected
                        ? 'border-neutral-900 bg-neutral-900 text-white'
                        : 'border-neutral-200 text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    {lang}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-neutral-500">The Translation API automatically detects and uses this preferred target language.</p>
          </div>

          {/* Blocked Users Section */}
          <div className="flex flex-col gap-3">
            <h3 className="font-mono text-xs uppercase tracking-wider text-neutral-400 font-semibold flex items-center gap-1.5">
              <Ban className="w-3.5 h-3.5" /> Blocked Users ({blockedUserIds.length})
            </h3>
            {blockedUserIds.length === 0 ? (
              <p className="text-xs text-neutral-500 bg-neutral-50 p-3 rounded-xl border border-neutral-200">
                You have not blocked any users. Blocked users cannot message you or view your updates.
              </p>
            ) : (
              <div className="flex flex-col gap-2 max-h-40 overflow-y-auto pr-1">
                {blockedUserIds.map((userId) => {
                  const u = getBlockedUserDetails(userId);
                  return (
                    <div key={userId} className="flex items-center justify-between bg-neutral-50 border border-neutral-200 p-2.5 rounded-xl">
                      <div className="flex items-center gap-2.5">
                        <img src={u.avatar} alt={u.name} className="w-8 h-8 rounded-full object-cover" referrerPolicy="no-referrer" />
                        <div className="flex flex-col">
                          <span className="font-sans text-xs font-bold text-neutral-900">{u.name}</span>
                          <span className="font-mono text-[10px] text-neutral-400">@{u.username}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleUnblock(userId)}
                        className="px-3 py-1 bg-white hover:bg-neutral-900 hover:text-white border border-neutral-300 text-neutral-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        Unblock
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Policy Modal / View Overlay */}
        {showPolicy && (
          <div className="absolute inset-0 z-50 bg-white flex flex-col">
            <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between bg-neutral-50">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-indigo-600" />
                <h3 className="font-display font-bold text-neutral-900 text-sm">Bythex App Policy & Terms of Service</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPolicy(false)}
                className="w-8 h-8 rounded-full bg-neutral-200 hover:bg-neutral-300 text-neutral-700 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex flex-col gap-4 text-xs text-neutral-700 leading-relaxed font-sans">
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-amber-900">
                <strong>Effective Date:</strong> September 2026. Welcome to Bythex! Please read our policy and terms carefully before using our platform.
              </div>

              <h4 className="font-display font-bold text-sm text-neutral-900 mt-2">1. Acceptance of Terms & Services</h4>
              <p>By accessing or using Bythex ("App"), you agree to be bound by these Terms of Service and our Privacy Policy. If you do not agree to all terms, please refrain from using the platform.</p>

              <h4 className="font-display font-bold text-sm text-neutral-900 mt-2">2. User Accounts & Google Sign-In</h4>
              <p>You may register using your email or Google account credentials. You are responsible for maintaining the security of your account and any activity occurring under your username. Bythex employs secure authentication tokens and never stores plaintext passwords.</p>

              <h4 className="font-display font-bold text-sm text-neutral-900 mt-2">3. User-Generated Content & Code of Conduct</h4>
              <p>Users can share posts, videos, images, and engage in messaging. You retain ownership of your content, but grant Bythex a license to display it within the app. Harassment, hate speech, copyright infringement, and malicious behavior are strictly prohibited.</p>

              <h4 className="font-display font-bold text-sm text-neutral-900 mt-2">4. AI Features & Gemini Integration</h4>
              <p>Bythex incorporates Gemini AI assistants to help with drafting messages and smart content organization. AI responses are generated algorithmically and should be reviewed by users prior to publishing or sending.</p>

              <h4 className="font-display font-bold text-sm text-neutral-900 mt-2">5. M-Pesa Bundles & Payments</h4>
              <p>The app provides auxiliary utilities such as M-Pesa airtime and data bundle purchases. Transactions simulate secure carrier billing integrations and secure token receipts.</p>

              <h4 className="font-display font-bold text-sm text-neutral-900 mt-2">6. Privacy & Data Protection</h4>
              <p>We respect your privacy. We collect minimal profile data required to operate social interactions and encrypted message chats. Your data is never sold to third parties.</p>

              <div className="pt-4 border-t border-neutral-200 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowPolicy(false)}
                  className="px-5 py-2.5 bg-neutral-900 text-white rounded-xl font-display font-bold text-xs hover:bg-black transition-colors cursor-pointer"
                >
                  I Understand & Agree
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer actions */}
        <div className="px-6 py-4 border-t border-neutral-100 bg-neutral-50/50 flex items-center justify-between">
          {onLogout ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onLogout();
              }}
              className="flex items-center gap-2 border border-neutral-300 hover:border-rose-600 hover:text-rose-600 hover:bg-rose-50 text-xs font-semibold px-4 py-2.5 rounded-xl transition-all cursor-pointer text-neutral-600 bg-white"
            >
              <LogOut className="w-3.5 h-3.5" />
              Log Out
            </button>
          ) : <div />}

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-display font-medium text-neutral-600 hover:bg-neutral-200/60 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2.5 bg-neutral-900 hover:bg-black text-white rounded-xl text-xs font-display font-bold tracking-wider uppercase transition-all shadow-sm cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

