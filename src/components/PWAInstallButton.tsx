import React, { useState } from 'react';
import { Download, Check, Smartphone, X, Share } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'sidebar' | 'banner';
  className?: string;
}

export function PWAInstallButton({ variant = 'sidebar', className = '' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const [showIOSModal, setShowIOSModal] = useState(false);
  const [justInstalled, setJustInstalled] = useState(false);

  // Detect iOS Safari where beforeinstallprompt isn't fired
  const isIOS = typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);

  const handleInstallClick = async () => {
    if (isInstallable) {
      const success = await install();
      if (success) {
        setJustInstalled(true);
        setTimeout(() => setJustInstalled(false), 4000);
      }
    } else if (isIOS) {
      setShowIOSModal(true);
    } else {
      // If neither, inform user about browser menu "Install" or "Add to desktop"
      setShowIOSModal(true);
    }
  };

  if (isInstalled && !justInstalled) {
    if (variant === 'compact') return null;
    return (
      <div className={`flex items-center gap-2 px-3 py-2 text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-900/50 ${className}`}>
        <Check className="w-4 h-4" />
        <span>App Installed</span>
      </div>
    );
  }

  return (
    <>
      {variant === 'compact' ? (
        <button
          onClick={handleInstallClick}
          title="Install bythex App"
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-sm transition-all hover:scale-105 active:scale-95 cursor-pointer ${className}`}
        >
          <Download className="w-3.5 h-3.5 animate-bounce" />
          <span>Install App</span>
        </button>
      ) : variant === 'banner' ? (
        <div className={`flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-purple-900/40 via-indigo-900/30 to-purple-950/40 border border-purple-500/20 backdrop-blur-sm ${className}`}>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-600 flex items-center justify-center text-white shadow-md">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-neutral-900 dark:text-white">Install bythex</p>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">Offline feed reading & quick launch</p>
            </div>
          </div>
          <button
            onClick={handleInstallClick}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-purple-600 hover:bg-purple-700 text-white shadow-md transition-all active:scale-95 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Install</span>
          </button>
        </div>
      ) : (
        <button
          onClick={handleInstallClick}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold transition-all duration-200 cursor-pointer bg-gradient-to-r from-purple-600/10 hover:from-purple-600/20 to-pink-600/10 hover:to-pink-600/20 text-purple-700 dark:text-purple-300 border border-purple-300/40 dark:border-purple-800/40 hover:shadow-sm ${className}`}
        >
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center text-white flex-shrink-0 shadow">
            <Download className="w-4 h-4" />
          </div>
          <div className="text-left flex-1 min-w-0">
            <div className="font-bold text-neutral-900 dark:text-white text-xs truncate">Install App</div>
            <div className="text-[10px] text-neutral-500 dark:text-neutral-400 truncate">Works offline anytime</div>
          </div>
        </button>
      )}

      {/* iOS & Browser install guidance modal */}
      {showIOSModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-neutral-900 rounded-3xl p-6 max-w-sm w-full border border-neutral-200 dark:border-neutral-800 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowIOSModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center text-white mb-4 shadow-lg shadow-purple-500/20">
              <Smartphone className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-1.5">
              Install bythex on Device
            </h3>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-4 leading-relaxed">
              Install the app directly onto your home screen for full offline browsing, faster loading, and a seamless native experience.
            </p>

            <div className="space-y-3 bg-neutral-50 dark:bg-neutral-800/60 p-3.5 rounded-2xl border border-neutral-200/60 dark:border-neutral-700/60 text-xs text-neutral-700 dark:text-neutral-300">
              <div className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-purple-600 text-white font-bold text-[10px] flex items-center justify-center flex-shrink-0">1</span>
                <span className="flex items-center gap-1.5 flex-wrap">
                  Tap browser menu or Share button <Share className="w-3.5 h-3.5 inline text-purple-600 dark:text-purple-400" />
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-purple-600 text-white font-bold text-[10px] flex items-center justify-center flex-shrink-0">2</span>
                <span>Select <strong>"Add to Home Screen"</strong> or <strong>"Install app"</strong></span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-purple-600 text-white font-bold text-[10px] flex items-center justify-center flex-shrink-0">3</span>
                <span>Launch directly anytime, even with no internet connection!</span>
              </div>
            </div>

            <button
              onClick={() => setShowIOSModal(false)}
              className="mt-5 w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs transition-colors cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
