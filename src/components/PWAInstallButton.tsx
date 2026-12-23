import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`primary-crystal-btn flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold text-white ${
          compact ? 'px-3.5 py-2 text-xs' : 'w-full px-5 py-3 text-sm'
        }`}
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>Install App</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowIOSGuide(true)}
        className={`glass-button flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-medium text-cyan-100 ${
          compact ? 'px-3.5 py-2 text-xs' : 'w-full px-5 py-3 text-sm'
        }`}
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>{isIOS ? 'Install on iPhone / iPad' : 'Install on Phone'}</span>
      </button>

      {showIOSGuide && (
        <div
          className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Install Water Master"
        >
          <div className="glass-panel animate-modal-enter relative w-full max-w-sm rounded-3xl p-6 text-slate-100">
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              aria-label="Close"
              className="glass-button absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-slate-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="font-display text-lg font-semibold tracking-wide text-white">
              Install WATER MASTER
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {isIOS ? (
                <>
                  Open in Safari, tap the <Share className="inline h-3.5 w-3.5 text-cyan-300" />{' '}
                  <strong className="text-white">Share</strong> button, then choose{' '}
                  <strong className="text-white">Add to Home Screen</strong>.
                </>
              ) : (
                <>
                  In Chrome, Samsung Internet, Redmi, or Poco browsers, open the browser menu and
                  tap <strong className="text-white">Add to Home screen</strong> or{' '}
                  <strong className="text-white">Install app</strong> for full-screen offline play.
                </>
              )}
            </p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="primary-crystal-btn mt-5 w-full rounded-xl py-2.5 text-sm font-semibold text-white"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
