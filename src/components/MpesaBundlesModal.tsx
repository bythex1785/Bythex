import React, { useState } from 'react';
import { X, Smartphone, Zap, Wifi, CheckCircle2, ShieldCheck, ArrowRight, Loader2, Phone } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User } from '../types';

interface MpesaBundlesModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  triggerToast: (message: string, type: 'success' | 'heart') => void;
}

interface BundlePlan {
  id: string;
  name: string;
  data: string;
  validity: string;
  priceKsh: number;
  category: 'daily' | 'weekly' | 'monthly' | 'unlimited';
  popular?: boolean;
}

const BUNDLE_PLANS: BundlePlan[] = [
  { id: '1', name: 'Daily Flash 1GB', data: '1 GB', validity: '24 Hours', priceKsh: 50, category: 'daily', popular: true },
  { id: '2', name: 'Daily WhatsApp & Social', data: '350 MB + Social', validity: '24 Hours', priceKsh: 20, category: 'daily' },
  { id: '3', name: 'Weekly Mega 3GB', data: '3 GB + Free Nights', validity: '7 Days', priceKsh: 250, category: 'weekly', popular: true },
  { id: '4', name: 'Weekly Unlimited Lite', data: 'Unlimited (1Mbps)', validity: '7 Days', priceKsh: 499, category: 'weekly' },
  { id: '5', name: 'Monthly Pro 15GB', data: '15 GB + 1000 SMS', validity: '30 Days', priceKsh: 1000, category: 'monthly', popular: true },
  { id: '6', name: 'Monthly Unlimited Max', data: 'Unlimited High-Speed', validity: '30 Days', priceKsh: 2999, category: 'monthly' },
  { id: '7', name: '3-Hour Night Owl', data: 'Uncapped Data', validity: '3 Hours', priceKsh: 30, category: 'unlimited' },
];

export function MpesaBundlesModal({ isOpen, onClose, currentUser, triggerToast }: MpesaBundlesModalProps) {
  const [selectedNetwork, setSelectedNetwork] = useState<'safaricom' | 'airtel' | 'telkom'>('safaricom');
  const [phoneNumber, setPhoneNumber] = useState('0712345678');
  const [selectedBundle, setSelectedBundle] = useState<BundlePlan>(BUNDLE_PLANS[0]);
  const [categoryTab, setCategoryTab] = useState<'daily' | 'weekly' | 'monthly' | 'unlimited'>('daily');
  const [step, setStep] = useState<'select' | 'processing' | 'success'>('select');
  const [stkMessage, setStkMessage] = useState('');

  if (!isOpen) return null;

  const handlePurchase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber || phoneNumber.length < 10) {
      triggerToast('Please enter a valid registered phone number', 'heart');
      return;
    }

    setStep('processing');
    setStkMessage(`STK Push sent to ${phoneNumber} (${selectedNetwork.toUpperCase()}). Please enter your M-Pesa PIN.`);

    setTimeout(() => {
      setStep('success');
      triggerToast(`Successfully purchased ${selectedBundle.name} for KSh ${selectedBundle.priceKsh}!`, 'success');
    }, 3500);
  };

  const resetAndClose = () => {
    setStep('select');
    onClose();
  };

  const filteredBundles = BUNDLE_PLANS.filter((b) => b.category === categoryTab);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-white rounded-2xl shadow-2xl border border-neutral-200 w-full max-w-lg overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between bg-emerald-900 text-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-800 text-emerald-100 flex items-center justify-center font-bold text-base shadow-inner">
              💚
            </div>
            <div>
              <h2 className="font-display font-bold text-white text-base">M-Pesa Bundle Store</h2>
              <p className="font-sans text-xs text-emerald-200">Instant Data & Airtime via STK Push</p>
            </div>
          </div>
          <button
            onClick={resetAndClose}
            className="w-8 h-8 rounded-full bg-emerald-800/60 hover:bg-emerald-800 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex flex-col gap-5 font-sans">
          {step === 'select' && (
            <form onSubmit={handlePurchase} className="flex flex-col gap-5">
              {/* Free Pass Toggle Banner */}
              <div className="bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 text-neutral-950 p-4 rounded-2xl flex items-center justify-between shadow-md">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white text-amber-700 flex items-center justify-center font-bold text-lg shadow-inner flex-shrink-0">
                    ⚡
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-sm tracking-tight">Free Data Pass Toggle</h3>
                    <p className="font-sans text-xs text-neutral-900">Enable zero-rated internet & streaming instantly</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    triggerToast('🎉 Free Data Pass Activated! Enjoy zero-rated browsing & streaming.', 'success');
                    resetAndClose();
                  }}
                  className="px-4 py-2 bg-neutral-950 hover:bg-neutral-900 text-white rounded-xl text-xs font-display font-bold transition-all cursor-pointer shadow-sm flex-shrink-0"
                >
                  Turn ON Free
                </button>
              </div>
              {/* Network Provider */}
              <div className="flex flex-col gap-2">
                <label className="font-mono text-xs uppercase tracking-wider text-neutral-500 font-semibold">
                  1. Select Network Provider
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { id: 'safaricom', name: 'Safaricom M-Pesa', color: 'border-emerald-600 bg-emerald-50/60 text-emerald-900' },
                    { id: 'airtel', name: 'Airtel Money', color: 'border-rose-600 bg-rose-50/60 text-rose-900' },
                    { id: 'telkom', name: 'Telkom T-Kash', color: 'border-blue-600 bg-blue-50/60 text-blue-900' },
                  ].map((net) => {
                    const isSelected = selectedNetwork === net.id;
                    return (
                      <button
                        key={net.id}
                        type="button"
                        onClick={() => setSelectedNetwork(net.id as any)}
                        className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          isSelected
                            ? `ring-2 ring-offset-1 ring-neutral-900 font-bold ${net.color}`
                            : 'border-neutral-200 text-neutral-600 hover:bg-neutral-50'
                        }`}
                      >
                        <span className="text-xs font-display text-center">{net.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Phone number */}
              <div className="flex flex-col gap-2">
                <label className="font-mono text-xs uppercase tracking-wider text-neutral-500 font-semibold flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" /> 2. Registered Mobile Number
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 font-mono text-sm">+254</span>
                  <input
                    type="tel"
                    value={phoneNumber.startsWith('0') ? phoneNumber.slice(1) : phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="712 345 678"
                    className="w-full pl-16 pr-4 py-3 rounded-xl border border-neutral-300 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
                    required
                  />
                </div>
                <span className="text-[11px] text-neutral-400">STK prompt will be sent directly to this number.</span>
              </div>

              {/* Bundle selection */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label className="font-mono text-xs uppercase tracking-wider text-neutral-500 font-semibold flex items-center gap-1.5">
                    <Wifi className="w-3.5 h-3.5" /> 3. Choose Data Bundle
                  </label>
                  {/* Category tabs */}
                  <div className="flex gap-1 bg-neutral-100 p-1 rounded-lg">
                    {(['daily', 'weekly', 'monthly', 'unlimited'] as const).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategoryTab(cat)}
                        className={`px-2.5 py-1 rounded-md text-[10px] font-display capitalize transition-all cursor-pointer ${
                          categoryTab === cat ? 'bg-white text-neutral-900 font-bold shadow-xs' : 'text-neutral-500 hover:text-neutral-900'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-1 max-h-56 overflow-y-auto pr-1">
                  {filteredBundles.map((b) => {
                    const isSelected = selectedBundle.id === b.id;
                    return (
                      <div
                        key={b.id}
                        onClick={() => setSelectedBundle(b)}
                        className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between relative ${
                          isSelected
                            ? 'border-emerald-600 bg-emerald-50/40 ring-1 ring-emerald-600'
                            : 'border-neutral-200 hover:border-neutral-300 bg-white'
                        }`}
                      >
                        {b.popular && (
                          <span className="absolute top-2 right-2 px-1.5 py-0.5 bg-amber-100 text-amber-800 text-[9px] font-bold rounded-full font-mono">
                            POPULAR
                          </span>
                        )}
                        <div className="flex flex-col gap-0.5">
                          <span className="font-display font-bold text-xs text-neutral-900 pr-12">{b.name}</span>
                          <span className="font-sans text-sm font-semibold text-emerald-700">{b.data}</span>
                          <span className="text-[10px] text-neutral-500 font-mono">Validity: {b.validity}</span>
                        </div>
                        <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-2">
                          <span className="font-mono font-bold text-xs text-neutral-900">KSh {b.priceKsh}</span>
                          <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-neutral-300'}`}>
                            {isSelected && <CheckCircle2 className="w-3 h-3" />}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                className="w-full mt-2 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-display font-bold text-sm tracking-wide shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Pay KSh {selectedBundle.priceKsh} with M-Pesa</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {step === 'processing' && (
            <div className="py-12 flex flex-col items-center justify-center text-center gap-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center animate-pulse">
                  <Smartphone className="w-8 h-8" />
                </div>
                <div className="absolute -top-1 -right-1">
                  <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
                </div>
              </div>
              <div className="flex flex-col gap-1 max-w-xs">
                <h3 className="font-display font-bold text-neutral-900 text-base">Check Your Phone</h3>
                <p className="font-sans text-xs text-neutral-600 leading-relaxed">{stkMessage}</p>
              </div>
              <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200 text-xs text-neutral-500 font-mono mt-2">
                Simulating STK Push confirmation... (takes ~3s)
              </div>
            </div>
          )}

          {step === 'success' && (
            <div className="py-8 flex flex-col items-center justify-center text-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center shadow-xl animate-bounce">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="font-display font-bold text-neutral-900 text-lg">Bundle Purchase Successful!</h3>
                <p className="font-sans text-xs text-neutral-600">
                  {selectedBundle.name} ({selectedBundle.data}) credited to <span className="font-mono font-semibold text-emerald-600">+254{phoneNumber}</span>.
                </p>
              </div>

              <div className="w-full bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 rounded-2xl p-5 border border-emerald-200 text-left font-mono text-xs flex flex-col gap-2 shadow-inner">
                <div className="flex justify-between items-center text-neutral-500 border-b border-emerald-200/60 pb-1.5">
                  <span>Receipt No:</span>
                  <span className="text-emerald-700 font-bold">MPESA{Math.floor(100000000 + Math.random() * 900000000)}</span>
                </div>
                <div className="flex justify-between items-center text-neutral-500 border-b border-emerald-200/60 pb-1.5">
                  <span>Amount Paid:</span>
                  <span className="text-neutral-900 font-bold text-sm">KSh {selectedBundle.priceKsh}.00</span>
                </div>
                <div className="flex justify-between items-center text-neutral-500 border-b border-emerald-200/60 pb-1.5">
                  <span>Network:</span>
                  <span className="text-emerald-800 uppercase font-bold">{selectedNetwork}</span>
                </div>
                <div className="flex justify-between items-center text-neutral-500">
                  <span>Validity:</span>
                  <span className="text-neutral-900 font-bold">{selectedBundle.validity}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={resetAndClose}
                className="w-full mt-2 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl font-display font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg"
              >
                Done & View Bundles
              </button>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="px-6 py-3 border-t border-neutral-100 bg-neutral-50/50 flex items-center justify-center gap-2 text-neutral-400 text-[11px] font-mono">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          Secured by Safaricom & Airtel Kenya Gateway API
        </div>
      </motion.div>
    </div>
  );
}
