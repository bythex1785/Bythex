/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, DollarSign, TrendingUp, Award, Gift, Wallet, Users, BarChart3, Sparkles, CheckCircle2, ArrowUpRight, ShieldCheck, CreditCard } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User } from '../types';

interface ProfessionalDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onTriggerToast: (message: string, type?: 'success' | 'heart' | 'alert' | 'info') => void;
  onSubscribeVerification: () => void;
}

export function ProfessionalDashboardModal({
  isOpen,
  onClose,
  currentUser,
  onTriggerToast,
  onSubscribeVerification
}: ProfessionalDashboardModalProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'gifts' | 'payouts' | 'analytics' | 'verification'>('overview');
  const [payoutMethod, setPayoutMethod] = useState<'mpesa' | 'bank'>('mpesa');
  const [phoneNumber, setPhoneNumber] = useState('+254 712 345 678');
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [isSubscriptionsEnabled, setIsSubscriptionsEnabled] = useState(true);

  if (!isOpen) return null;

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    setIsWithdrawing(true);
    setTimeout(() => {
      setIsWithdrawing(false);
      onTriggerToast('Successfully initiated payout of $1,250.00 to your account!', 'success');
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-3xl bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between bg-neutral-50 dark:bg-neutral-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-emerald-500 flex items-center justify-center text-white shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg dark:text-white flex items-center gap-2">
                Professional Creator Dashboard
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 font-bold">
                  Verified Partner
                </span>
              </h2>
              <p className="font-sans text-xs text-neutral-500 dark:text-neutral-400">
                Manage earnings, virtual gifts, live streams revenue, and payouts
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-neutral-200 dark:border-neutral-800 px-6 gap-6 bg-white dark:bg-neutral-900">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3 font-sans text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'overview'
                ? 'border-black dark:border-white text-black dark:text-white'
                : 'border-transparent text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Overview & Stats
          </button>
          <button
            onClick={() => setActiveTab('gifts')}
            className={`py-3 font-sans text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'gifts'
                ? 'border-black dark:border-white text-black dark:text-white'
                : 'border-transparent text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300'
            }`}
          >
            <Gift className="w-4 h-4" />
            Virtual Gifts & Tips
          </button>
          <button
            onClick={() => setActiveTab('payouts')}
            className={`py-3 font-sans text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'payouts'
                ? 'border-black dark:border-white text-black dark:text-white'
                : 'border-transparent text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300'
            }`}
          >
            <Wallet className="w-4 h-4" />
            Earnings & Payouts
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`py-3 font-sans text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'analytics'
                ? 'border-black dark:border-white text-black dark:text-white'
                : 'border-transparent text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            Audience Growth
          </button>
          <button
            onClick={() => setActiveTab('verification')}
            className={`py-3 font-sans text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'verification'
                ? 'border-black dark:border-white text-black dark:text-white'
                : 'border-transparent text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-blue-500" />
            Verified Blue Tick
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {activeTab === 'verification' && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-900 to-indigo-900 text-white flex flex-col gap-4 relative overflow-hidden shadow-xl">
                <div className="absolute top-0 right-0 p-6 opacity-15">
                  <ShieldCheck className="w-32 h-32 text-blue-400" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="p-2 bg-blue-500 text-white rounded-xl">
                    <ShieldCheck className="w-6 h-6" />
                  </span>
                  <div>
                    <h3 className="font-display font-extrabold text-xl flex items-center gap-2">
                      Get Verified with Blue Tick Badge
                      {currentUser.isVerified && <span className="text-xs bg-emerald-500 text-black px-2 py-0.5 rounded-full font-bold">Active</span>}
                    </h3>
                    <p className="font-sans text-xs text-blue-200 mt-0.5">Subscribe to Creator Verification for $9.99/month</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                  <div className="flex items-center gap-2.5 p-3 bg-white/10 backdrop-blur-md rounded-xl text-xs font-sans">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>Official Blue Tick badge on profile & comments</span>
                  </div>
                  <div className="flex items-center gap-2.5 p-3 bg-white/10 backdrop-blur-md rounded-xl text-xs font-sans">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>Priority algorithm placement & viral boost access</span>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <div>
                    <span className="font-mono text-xs text-blue-200">Subscription Fee</span>
                    <h4 className="font-display font-bold text-2xl">$9.99 <span className="text-xs font-sans font-normal text-blue-300">/ month</span></h4>
                  </div>
                  <button
                    onClick={() => {
                      onSubscribeVerification();
                      onTriggerToast('🎉 Verified! Subscription active with Blue Tick badge unlocked.', 'success');
                    }}
                    disabled={currentUser.isVerified}
                    className="px-6 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-emerald-500 disabled:text-neutral-950 text-white font-display font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer"
                  >
                    {currentUser.isVerified ? '✓ Verified Creator (Subscribed)' : 'Subscribe & Get Blue Tick'}
                  </button>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-800 space-y-3">
                <h4 className="font-display font-bold text-sm dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  Post Boosting & Viral Reach ($5.00)
                </h4>
                <p className="font-sans text-xs text-neutral-600 dark:text-neutral-400">
                  Boost any of your published posts for $5.00 to immediately push them into the algorithm feed, generating +15,400 likes, massive reposts, and viral exposure. Click the 🚀 Boost button on any post card to activate!
                </p>
              </div>
            </div>
          )}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Earnings summary banner */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-gradient-to-br from-neutral-900 to-neutral-800 text-white shadow-lg relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <DollarSign className="w-20 h-20" />
                  </div>
                  <p className="font-mono text-xs uppercase tracking-wider text-neutral-400">Available Balance</p>
                  <h3 className="font-display font-extrabold text-3xl mt-1">$4,285.50</h3>
                  <div className="flex items-center gap-1.5 mt-3 text-emerald-400 font-sans text-xs font-semibold">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>+18.4% this month</span>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white dark:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-700 shadow-sm">
                  <p className="font-mono text-xs uppercase tracking-wider text-neutral-500 dark:text-neutral-400">Total Gifts Received</p>
                  <h3 className="font-display font-extrabold text-2xl mt-1 dark:text-white">1,420 Gifts</h3>
                  <p className="font-sans text-xs text-neutral-500 mt-2">Across 24 live streams & videos</p>
                </div>

                <div className="p-5 rounded-2xl bg-white dark:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-700 shadow-sm">
                  <p className="font-mono text-xs uppercase tracking-wider text-neutral-500 dark:text-neutral-400">Subscriber Support</p>
                  <h3 className="font-display font-extrabold text-2xl mt-1 dark:text-white">385 Supporters</h3>
                  <p className="font-sans text-xs text-emerald-600 dark:text-emerald-400 mt-2 font-semibold">Active monthly tier</p>
                </div>
              </div>

              {/* Quick Monetization Perks */}
              <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-sm dark:text-white">Creator Subscriptions Toggle Key</h3>
                      <p className="font-sans text-xs text-neutral-500">Allow followers to subscribe monthly for exclusive posts & subscriber badge</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsSubscriptionsEnabled(!isSubscriptionsEnabled);
                      onTriggerToast(
                        !isSubscriptionsEnabled
                          ? '🚀 Creator Subscriptions Enabled! Followers can now subscribe.'
                          : '⏸️ Creator Subscriptions Paused.',
                        'success'
                      );
                    }}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                      isSubscriptionsEnabled ? 'bg-emerald-500' : 'bg-neutral-300 dark:bg-neutral-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        isSubscriptionsEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                  <div className="flex items-start gap-3 p-3 bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-sans font-bold text-xs dark:text-white">Live Stream Tipping & Gifts</h4>
                      <p className="font-sans text-[11px] text-neutral-500 mt-0.5">Viewers can send roses, coffee, hearts, and diamond gifts during live broadcasts.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-sans font-bold text-xs dark:text-white">Post & Video Tipping</h4>
                      <p className="font-sans text-[11px] text-neutral-500 mt-0.5">Tip button enabled on all uploaded videos and photo cards.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'gifts' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-sm dark:text-white">Recent Virtual Gifts & Tips</h3>
                <span className="text-xs font-mono text-neutral-500">Showing last 7 days</span>
              </div>
              <div className="space-y-2">
                {[
                  { user: 'Sarah Jenkins', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80', gift: '💎 Diamond Crown', amount: '$50.00', time: '10 mins ago' },
                  { user: 'Marcus Vance', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80', gift: '☕ Coffee & Pastry', amount: '$10.00', time: '1 hour ago' },
                  { user: 'Elena Rostova', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80', gift: '🌹 Golden Rose', amount: '$25.00', time: '3 hours ago' },
                  { user: 'David Kim', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=100&q=80', gift: '🚀 Rocket Boost', amount: '$100.00', time: 'Yesterday' },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-800">
                    <div className="flex items-center gap-3">
                      <img src={item.avatar} alt={item.user} className="w-10 h-10 rounded-full object-cover" />
                      <div>
                        <h4 className="font-sans font-bold text-xs dark:text-white">{item.user}</h4>
                        <p className="font-sans text-[11px] text-neutral-500">{item.gift} • <span className="text-neutral-400">{item.time}</span></p>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-lg">
                      +{item.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'payouts' && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-neutral-900 text-white flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-xs text-neutral-400 uppercase tracking-wider">Ready for Payout</p>
                  <h3 className="font-display font-extrabold text-3xl mt-1">$4,285.50</h3>
                  <p className="font-sans text-xs text-neutral-400 mt-1">Minimum payout threshold: $50.00</p>
                </div>
                <button
                  onClick={() => setActiveTab('payouts')}
                  className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-black font-display font-bold text-xs rounded-xl shadow-lg transition-colors cursor-pointer"
                  onClickCapture={() => {
                    // Scroll down to form
                  }}
                >
                  Request Payout Now
                </button>
              </div>

              <form onSubmit={handleWithdraw} className="p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-800 space-y-4">
                <h3 className="font-display font-bold text-sm dark:text-white flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-emerald-500" />
                  Select Payout Method
                </h3>
                
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPayoutMethod('mpesa')}
                    className={`p-4 rounded-xl border text-left font-sans transition-all cursor-pointer flex flex-col gap-1 ${
                      payoutMethod === 'mpesa'
                        ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30 dark:border-emerald-500'
                        : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900'
                    }`}
                  >
                    <span className="font-bold text-xs dark:text-white">M-Pesa Mobile Money</span>
                    <span className="text-[11px] text-neutral-500">Instant transfer to phone</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayoutMethod('bank')}
                    className={`p-4 rounded-xl border text-left font-sans transition-all cursor-pointer flex flex-col gap-1 ${
                      payoutMethod === 'bank'
                        ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30 dark:border-emerald-500'
                        : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900'
                    }`}
                  >
                    <span className="font-bold text-xs dark:text-white">Bank Wire Transfer</span>
                    <span className="text-[11px] text-neutral-500">2-3 business days</span>
                  </button>
                </div>

                <div className="space-y-2">
                  <label className="font-mono text-xs uppercase text-neutral-500 font-semibold">
                    {payoutMethod === 'mpesa' ? 'M-Pesa Phone Number' : 'Bank Account Number / IBAN'}
                  </label>
                  <input
                    type="text"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 font-sans text-xs dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isWithdrawing}
                  className="w-full py-3.5 bg-black dark:bg-white text-white dark:text-black rounded-xl font-display font-bold text-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isWithdrawing ? 'Processing Transfer...' : 'Withdraw $1,250.00 Now'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="space-y-4">
              <h3 className="font-display font-bold text-sm dark:text-white">Audience & Fan Growth Insights</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-800">
                  <p className="font-mono text-xs text-neutral-500">Profile Visits (30d)</p>
                  <h4 className="font-display font-bold text-xl mt-1 dark:text-white">45,210</h4>
                  <span className="text-[11px] text-emerald-500 font-semibold">+24.5% vs last month</span>
                </div>
                <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-800">
                  <p className="font-mono text-xs text-neutral-500">Video Watch Time</p>
                  <h4 className="font-display font-bold text-xl mt-1 dark:text-white">1,840 Hours</h4>
                  <span className="text-[11px] text-emerald-500 font-semibold">+38.1% vs last month</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
