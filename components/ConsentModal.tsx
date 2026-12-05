"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";

interface ConsentModalProps {
  onAccept: () => void;
  onDecline: () => void;
}

export default function ConsentModal({ onAccept, onDecline }: ConsentModalProps) {
  const [agreed, setAgreed] = useState(false);
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [captchaLoading, setCaptchaLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  const handleCaptchaClick = () => {
    if (!captchaVerified) {
      setCaptchaLoading(true);
      // Simulate verification delay
      setTimeout(() => {
        setCaptchaLoading(false);
        setCaptchaVerified(true);
      }, 1500);
    }
  };

  const modalContent = (
    <div className="fixed inset-0 bg-black/80 z-[9999] flex items-center justify-center p-4">
      <div className="bg-gray-800 rounded-2xl p-8 max-w-2xl w-full border border-gray-700">
        <h2 className="text-2xl font-bold text-white mb-4">
          ⚠️ Biometric Data Consent
        </h2>
        
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 mb-6">
          <p className="text-yellow-200 text-sm leading-relaxed">
            <strong className="block mb-2">Important: Please read carefully</strong>
            By clicking "I Accept", you explicitly consent to the following:
          </p>
        </div>

        <div className="space-y-4 mb-6 text-gray-300">
          <div className="flex items-start space-x-3">
            <svg className="w-5 h-5 text-blue-400 mt-1 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <p className="text-sm">
              Your <strong>raw webcam image</strong> (biometric data) will be captured and uploaded to <strong>IPFS via Pinata</strong>.
            </p>
          </div>

          <div className="flex items-start space-x-3">
            <svg className="w-5 h-5 text-blue-400 mt-1 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <p className="text-sm">
              This image will be <strong>publicly accessible</strong> on the IPFS network and cannot be deleted.
            </p>
          </div>

          <div className="flex items-start space-x-3">
            <svg className="w-5 h-5 text-blue-400 mt-1 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <p className="text-sm">
              The purpose is to <strong>notarize and prove authenticity</strong> of the AI-generated content you are about to create.
            </p>
          </div>

          <div className="flex items-start space-x-3">
            <svg className="w-5 h-5 text-blue-400 mt-1 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <p className="text-sm">
              A timestamped certificate with your consent will be created and stored on IPFS.
            </p>
          </div>
        </div>

        <div className="bg-gray-900/50 border border-gray-700 rounded-lg p-4 mb-4">
          <label className="flex items-start space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-1 w-5 h-5 rounded border-gray-600 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-300">
              I have read and understood the above information. I explicitly consent to the upload of my webcam biometric image to IPFS via Pinata for the purpose of notarizing AI-generated content. I understand this data will be publicly accessible and permanent.
            </span>
          </label>
        </div>

        {/* Cloudflare Turnstile-like CAPTCHA */}
        <div className="bg-gray-900/50 border border-gray-700 rounded-lg p-4 mb-6">
          <div 
            onClick={handleCaptchaClick}
            className={`flex items-center space-x-3 cursor-pointer transition-all ${
              captchaVerified ? 'opacity-100' : 'hover:bg-gray-800/50'
            } p-2 rounded`}
          >
            <div className={`w-6 h-6 border-2 rounded flex items-center justify-center transition-all ${
              captchaVerified 
                ? 'bg-green-500 border-green-500' 
                : captchaLoading 
                ? 'border-blue-400' 
                : 'border-gray-500 bg-white'
            }`}>
              {captchaLoading && (
                <svg className="animate-spin h-4 w-4 text-blue-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              )}
              {captchaVerified && (
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              )}
            </div>
            <div className="flex-1">
              <span className="text-sm text-gray-300 font-medium">
                {captchaVerified ? "Verified" : "I'm not a robot"}
              </span>
            </div>
            <div className="flex flex-col items-end text-xs text-gray-500">
              <div className="flex items-center space-x-1">
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
                </svg>
                <span>Cloudflare</span>
              </div>
              <span className="text-[10px]">Turnstile</span>
            </div>
          </div>
        </div>

        <div className="flex space-x-4">
          <button
            onClick={onAccept}
            disabled={!agreed || !captchaVerified}
            className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            I Accept
          </button>
          <button
            onClick={onDecline}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            Decline
          </button>
        </div>

        <p className="text-xs text-gray-500 mt-4 text-center">
          Timestamp: {new Date().toISOString()}
        </p>
      </div>
    </div>
  );

  // Only render on client-side and use portal to render at document.body level
  if (!mounted) return null;
  return createPortal(modalContent, document.body);
}
