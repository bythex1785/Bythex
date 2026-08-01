/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User } from '../types';
import { MOCK_USERS } from '../data/mockData';
import { Phone, Lock, ArrowRight, ShieldCheck, User as UserIcon, Sparkles, AlertCircle, Eye, EyeOff, CheckCircle2, FileText, Smartphone } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SignInViewProps {
  onSignInSuccess: (user: User) => void;
}

// Preset demo accounts to make exploration seamless
const DEMO_ACCOUNTS = [
  {
    name: 'Sami Ngothi (Default)',
    mobile: '+44 7700 900077',
    password: 'sami123',
    userKey: 'sami'
  },
  {
    name: 'Amelia Chen',
    mobile: '+1 415 555 2673',
    password: 'amelia123',
    userKey: 'amelia_codes'
  },
  {
    name: 'Ethan Vance',
    mobile: '+49 30 555 4321',
    password: 'ethan123',
    userKey: 'ethan_flux'
  }
];

const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1));
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 100 }, (_, i) => String(currentYear - 5 - i)); // age 5 and older (down to 100 years ago)

export default function SignInView({ onSignInSuccess }: SignInViewProps) {
  const [isSignUp, setIsSignUp] = useState(true);
  
  // Input fields state
  const [countryCode, setCountryCode] = useState('+44');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Sign up additional fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [dobDay, setDobDay] = useState('1');
  const [dobMonth, setDobMonth] = useState('January');
  const [dobYear, setDobYear] = useState('2000');

  // UI state
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Phone validation & formatter
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, ''); // keep only numbers
    setPhoneNumber(value);
  };

  const constructFullNumber = () => {
    return `${countryCode} ${phoneNumber.trim()}`;
  };

  // Pre-fill credentials helper
  const handleQuickFill = (demo: typeof DEMO_ACCOUNTS[0]) => {
    setErrorMsg(null);
    const parts = demo.mobile.split(' ');
    if (parts.length > 1) {
      setCountryCode(parts[0]);
      setPhoneNumber(parts.slice(1).join(''));
    } else {
      setPhoneNumber(demo.mobile);
    }
    setPassword(demo.password);
  };

  // Handle Form Submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    // Basic Validation
    if (!phoneNumber) {
      setErrorMsg('Please enter your mobile phone number.');
      return;
    }
    if (phoneNumber.length < 6) {
      setErrorMsg('Please enter a valid mobile number.');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }
    if (password.length < 4) {
      setErrorMsg('Password should be at least 4 characters.');
      return;
    }

    if (isSignUp) {
      if (!firstName.trim()) {
        setErrorMsg('Please enter your first name.');
        return;
      }
      if (!lastName.trim()) {
        setErrorMsg('Please enter your last name.');
        return;
      }
      if (!username.trim()) {
        setErrorMsg('Please choose a username.');
        return;
      }
      if (!dobDay || !dobMonth || !dobYear) {
        setErrorMsg('Please select your complete date of birth.');
        return;
      }
    }

    setIsLoading(true);

    // Simulate Network/Processing latency for elegant high-fidelity feel
    setTimeout(() => {
      setIsLoading(false);
      const fullMobile = constructFullNumber();

      if (isSignUp) {
        // Registering a new User dynamically
        const cleanedUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
        
        // Save customized dynamic mock users list in local storage for login persistence
        const existingUsersJson = localStorage.getItem('bythex_custom_users_list');
        let customUsersList: Record<string, User & { password?: string, mobile?: string, dob?: string }> = {};
        try {
          if (existingUsersJson && existingUsersJson !== 'undefined' && existingUsersJson !== 'null') {
            customUsersList = JSON.parse(existingUsersJson);
          }
        } catch (e) {
          console.error("Error parsing bythex_custom_users_list", e);
        }

        // Check if username already exists in default list or custom list
        const usernameExists = Object.values(MOCK_USERS).some(u => u.username === cleanedUsername) || 
                               Object.values(customUsersList).some(u => u.username === cleanedUsername);

        if (usernameExists) {
          setErrorMsg(`Username @${cleanedUsername} is already taken.`);
          return;
        }

        const bdayString = `${dobDay} ${dobMonth} ${dobYear}`;
        const newUser: User & { password?: string, mobile?: string, dob?: string } = {
          id: `user_${Date.now()}`,
          username: cleanedUsername,
          name: `${firstName.trim()} ${lastName.trim()}`,
          avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 1000000)}?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80`,
          banner: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
          bio: bio.trim() || `Creative designer & dynamic explorer. Born ${bdayString}. ☕`,
          website: `${cleanedUsername}.social`,
          location: 'Remote',
          followersCount: 0,
          followingCount: 4,
          isVerified: false,
          joinedDate: 'Just now',
          isActive: true,
          mobile: fullMobile,
          password: password,
          dob: bdayString
        };

        // Cache user details locally
        customUsersList[cleanedUsername] = newUser;
        localStorage.setItem('bythex_custom_users_list', JSON.stringify(customUsersList));

        setSuccessMsg('Account created successfully! Logging you in...');
        setTimeout(() => {
          onSignInSuccess(newUser);
        }, 1200);

      } else {
        // Logging in
        const existingUsersJson = localStorage.getItem('bythex_custom_users_list');
        let customUsersList: Record<string, User & { password?: string, mobile?: string }> = {};
        try {
          if (existingUsersJson && existingUsersJson !== 'undefined' && existingUsersJson !== 'null') {
            customUsersList = JSON.parse(existingUsersJson);
          }
        } catch (e) {
          console.error("Error parsing bythex_custom_users_list for login", e);
        }

        // Find match in Custom Registered list or check Default demo numbers
        let matchedUser: User | null = null;

        // Standardize input number for matching (without spaces and symbols)
        const normalizePhone = (num: string) => num.replace(/[^0-9+]/g, '');
        const targetNormalized = normalizePhone(fullMobile);

        // 1. Search in custom users
        const foundCustom = Object.values(customUsersList).find(u => 
          u.mobile && normalizePhone(u.mobile) === targetNormalized && u.password === password
        );

        if (foundCustom) {
          matchedUser = foundCustom;
        } else {
          // 2. Search in Demo Accounts pre-seeded credentials
          const matchedDemo = DEMO_ACCOUNTS.find(demo => 
            normalizePhone(demo.mobile) === targetNormalized && demo.password === password
          );

          if (matchedDemo) {
            matchedUser = MOCK_USERS[matchedDemo.userKey] || MOCK_USERS.sami;
          }
        }

        if (matchedUser) {
          setSuccessMsg(`Welcome back, ${matchedUser.name}! Initializing canvas...`);
          const userObj = matchedUser;
          setTimeout(() => {
            onSignInSuccess(userObj);
          }, 1200);
        } else {
          setErrorMsg('No user matching this mobile number and password was found. Check the quick-fill demo keys below!');
        }
      }
    }, 1500);
  };

  return (
    <div id="signin-view-root" className="min-h-screen bg-neutral-50 flex items-center justify-center p-4 selection:bg-black selection:text-white relative overflow-hidden">
      
      {/* Absolute decorative minimal background items */}
      <div className="absolute top-0 left-0 right-0 h-[500px] bg-gradient-to-b from-indigo-50/40 via-neutral-50/20 to-transparent pointer-events-none z-0" />
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-indigo-100/30 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-80 h-80 rounded-full bg-zinc-200/40 blur-2xl pointer-events-none" />

      <div className="w-full max-w-[460px] relative z-10 flex flex-col items-center">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center gap-3 mb-8 select-none text-center">
          <div className="relative w-12 h-12 rounded-2xl bg-black text-white flex items-center justify-center font-mono font-black text-2xl tracking-tighter shadow-md overflow-hidden">
            <span className="z-10 relative">X</span>
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-neutral-800 via-neutral-950 to-neutral-950" />
            <div className="absolute inset-[1px] rounded-[14px] border border-white/20 pointer-events-none" />
          </div>
          <div className="flex flex-col leading-tight items-center">
            <h1 className="font-display font-medium text-2xl text-neutral-900 tracking-tight flex items-center justify-center gap-1.5">
              bythex
              <span className="w-1.5 h-1.5 bg-neutral-950 rounded-full" />
            </h1>
            <p className="font-mono text-[10px] text-neutral-400 tracking-widest uppercase mt-1">Aesthetic Creative Network</p>
          </div>
        </div>

        {/* Main Authenticator Panel */}
        <div className="w-full bg-white border border-neutral-200 shadow-xl rounded-3xl p-6 md:p-8 flex flex-col relative overflow-hidden">
          
          <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-neutral-200 via-neutral-950 to-neutral-200" />

          {/* Form Header */}
          <div className="flex flex-col gap-1.5 mb-6 text-center select-none">
            <h2 className="font-display font-semibold text-lg text-neutral-950">
              {isSignUp ? 'Create Creative Builder Account' : 'Sign in to your Workspace'}
            </h2>
            <p className="font-sans text-xs text-neutral-400">
              {isSignUp 
                ? 'Join our aesthetic directory of designers and developers.' 
                : 'Enter your verified register mobile details below.'}
            </p>
          </div>

          {/* Status alerts */}
          <AnimatePresence mode="wait">
            {errorMsg && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4 bg-rose-50 border border-rose-200 rounded-xl p-3 flex items-start gap-2.5 text-rose-850 text-xs"
              >
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </motion.div>
            )}

            {successMsg && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4 bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-start gap-2.5 text-emerald-850 text-xs"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Core Authenticator Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            
            {/* Conditional Sign Up metadata */}
            {isSignUp && (
              <motion.div 
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col gap-3.5"
              >
                {/* Name inputs (First Name & Last Name) */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-mono text-[9px] text-neutral-400 uppercase tracking-widest pl-1 header-lbl">First Name</label>
                    <div className="relative">
                      <UserIcon className="absolute left-3 top-3 w-3.5 h-3.5 text-neutral-400" />
                      <input
                        type="text"
                        placeholder="e.g. Sami"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full bg-neutral-50/70 text-xs border border-neutral-200 pl-8 pr-3 py-3 rounded-xl focus:bg-white focus:outline-none focus:border-neutral-450 font-sans transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="font-mono text-[9px] text-neutral-400 uppercase tracking-widest pl-1 header-lbl">Last Name</label>
                    <div className="relative">
                      <UserIcon className="absolute left-3 top-3 w-3.5 h-3.5 text-neutral-400" />
                      <input
                        type="text"
                        placeholder="e.g. Ngothi"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full bg-neutral-50/70 text-xs border border-neutral-200 pl-8 pr-3 py-3 rounded-xl focus:bg-white focus:outline-none focus:border-neutral-450 font-sans transition-all"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Date of Birth Selection */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-mono text-[9px] text-neutral-400 uppercase tracking-widest pl-1 header-lbl">Date of birth</label>
                  <div className="grid grid-cols-3 gap-2">
                    {/* Day selector */}
                    <div className="relative">
                      <select
                        value={dobDay}
                        onChange={(e) => setDobDay(e.target.value)}
                        className="appearance-none w-full bg-neutral-50/70 text-xs border border-neutral-200 px-3 py-3 rounded-xl focus:bg-white focus:outline-none focus:border-neutral-450 font-mono transition-all cursor-pointer"
                      >
                        {DAYS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                      <div className="absolute right-2.5 top-3.5 pointer-events-none text-neutral-400 text-[8px] uppercase font-bold">D</div>
                    </div>

                    {/* Month selector */}
                    <div className="relative">
                      <select
                        value={dobMonth}
                        onChange={(e) => setDobMonth(e.target.value)}
                        className="appearance-none w-full bg-neutral-50/70 text-xs border border-neutral-200 px-3 py-3 rounded-xl focus:bg-white focus:outline-none focus:border-neutral-440 font-sans transition-all cursor-pointer"
                      >
                        {MONTHS.map((m) => (
                          <option key={m} value={m}>
                            {m.substring(0, 3)}
                          </option>
                        ))}
                      </select>
                      <div className="absolute right-2.5 top-3.5 pointer-events-none text-neutral-400 text-[8px] uppercase font-bold">M</div>
                    </div>

                    {/* Year selector */}
                    <div className="relative">
                      <select
                        value={dobYear}
                        onChange={(e) => setDobYear(e.target.value)}
                        className="appearance-none w-full bg-neutral-50/70 text-xs border border-neutral-200 px-3 py-3 rounded-xl focus:bg-white focus:outline-none focus:border-neutral-450 font-mono transition-all cursor-pointer"
                      >
                        {YEARS.map((y) => (
                          <option key={y} value={y}>
                            {y}
                          </option>
                        ))}
                      </select>
                      <div className="absolute right-2.5 top-3.5 pointer-events-none text-neutral-400 text-[8px] uppercase font-bold">Y</div>
                    </div>
                  </div>
                </div>

                {/* Handle Username input */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-mono text-[9px] text-neutral-400 uppercase tracking-widest pl-1 header-lbl">Unique Handle Username</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-3.5 text-xs font-mono text-neutral-400">@</span>
                    <input
                      type="text"
                      placeholder="e.g. samitypes"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full bg-neutral-50/70 text-xs border border-neutral-200 pl-8 pr-4 py-3 rounded-xl focus:bg-white focus:outline-none focus:border-neutral-450 font-sans transition-all"
                    />
                  </div>
                </div>

                {/* Short Bio input */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-mono text-[9px] text-neutral-400 uppercase tracking-widest pl-1 header-lbl">Dynamic Persona Bio</label>
                  <input
                    type="text"
                    placeholder="e.g. Minimalist developer & grid designer."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    maxLength={100}
                    className="w-full bg-neutral-50/70 text-xs border border-neutral-200 px-4 py-3 rounded-xl focus:bg-white focus:outline-none focus:border-neutral-450 font-sans transition-all"
                  />
                </div>
              </motion.div>
            )}

            {/* Mobile Number Inputs (Country Prefix & Local Input combined) */}
            <div className="flex flex-col gap-1.5">
              <label id="phone-input-label" className="font-mono text-[9px] text-neutral-400 uppercase tracking-widest pl-1 header-lbl">
                Mobile Number
              </label>
              
              <div className="flex gap-2">
                {/* Elegant Country Select Dropdown */}
                <div className="relative shrink-0">
                  <Smartphone className="absolute left-3 top-3.5 w-3.5 h-3.5 text-neutral-400 pointer-events-none" />
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="appearance-none bg-neutral-50/70 text-xs border border-neutral-200 pl-8 pr-6 py-3 rounded-xl focus:bg-white focus:outline-none focus:border-neutral-450 font-mono transition-all cursor-pointer"
                  >
                    <option value="+44">UK (+44)</option>
                    <option value="+1">US (+1)</option>
                    <option value="+49">DE (+49)</option>
                    <option value="+33">FR (+33)</option>
                    <option value="+81">JP (+81)</option>
                    <option value="+254">KE (+254)</option>
                    <option value="+61">AU (+61)</option>
                    <option value="+91">IN (+91)</option>
                  </select>
                  <div className="absolute right-2.5 top-4 pointer-events-none text-neutral-400 text-[8px]">▼</div>
                </div>

                {/* Numeric Mobile Input */}
                <div className="relative flex-1">
                  <Phone className="absolute left-3.5 top-3.5 w-4 h-4 text-neutral-400" />
                  <input
                    type="tel"
                    inputMode="numeric"
                    placeholder="7700 900077"
                    value={phoneNumber}
                    onChange={handlePhoneChange}
                    className="w-full bg-neutral-50/70 text-xs border border-neutral-200 pl-10 pr-4 py-3 rounded-xl focus:bg-white focus:outline-none focus:border-neutral-450 font-mono tracking-wide transition-all"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Password input */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center pl-1 select-none">
                <label className="font-mono text-[9px] text-neutral-400 uppercase tracking-widest header-lbl">Security Password</label>
                <span className="font-sans text-[10px] text-neutral-300">Minimum 4 chars</span>
              </div>
              
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-neutral-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-neutral-50/70 text-xs border border-neutral-200 pl-10 pr-10 py-3 rounded-xl focus:bg-white focus:outline-none focus:border-neutral-450 font-mono transition-all"
                  required
                />
                
                {/* Reveal button */}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3 text-neutral-400 hover:text-neutral-700 outline-none transition"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Authenticate Trigger Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="mt-3 bg-neutral-950 hover:bg-black text-white py-3.5 rounded-xl font-display text-xs font-bold tracking-wider uppercase select-none cursor-pointer flex items-center justify-center gap-2 group shadow-sm disabled:bg-neutral-200 disabled:text-neutral-400 disabled:cursor-not-allowed transition-all active:scale-[0.99]"
            >
              {isLoading ? (
                <div className="flex items-center gap-2 font-sans font-normal lowercase tracking-normal">
                  <span className="animate-spin h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full" />
                  <span>Processing connection...</span>
                </div>
              ) : (
                <>
                  <span>{isSignUp ? 'Create with Mobile' : 'Verify & Enter Workspace'}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Form Switch panel toggler */}
          <div className="mt-6 border-t border-neutral-100 pt-5 text-center select-none">
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className="font-sans text-xs text-neutral-500 hover:text-black transition-colors"
            >
              {isSignUp ? (
                <span>Already have a mobile profile? <strong className="font-semibold underline">Login now</strong></span>
              ) : (
                <span>New creative here? <strong className="font-semibold underline">Register with mobile</strong></span>
              )}
            </button>
          </div>
        </div>

        {/* Quick Demo Credentials Widget */}
        {!isSignUp && (
          <div className="w-full mt-6 bg-white/70 border border-neutral-200/60 rounded-2xl p-4 flex flex-col gap-3 select-none">
            <div className="flex items-center gap-1.5 px-0.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span className="font-mono text-[9px] font-bold text-neutral-400 uppercase tracking-widest">
                Quick-Access Demo Credentials (Tap to fill)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((demo, idx) => (
                <div
                  key={idx}
                  onClick={() => handleQuickFill(demo)}
                  className="bg-white hover:bg-neutral-900 hover:text-white border border-neutral-200/70 p-2.5 rounded-xl text-left cursor-pointer transition-all active:scale-[0.97] group"
                >
                  <div className="font-sans font-bold text-[10px] text-neutral-800 line-clamp-1 group-hover:text-amber-300">
                    {demo.name}
                  </div>
                  <div className="font-mono text-[8px] text-neutral-400 group-hover:text-neutral-200 mt-1">
                    {demo.mobile}
                  </div>
                  <div className="font-mono text-[8px] text-indigo-600 font-semibold group-hover:text-indigo-300 mt-0.5">
                    Pw: {demo.password}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer legalities */}
        <div className="mt-8 flex items-center gap-1.5 font-mono text-[8.5px] text-neutral-400 select-none uppercase tracking-widest">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500/80" />
          <span>Secured by Dynamic Mobile Hash • 128bit AES</span>
        </div>
      </div>
    </div>
  );
}
