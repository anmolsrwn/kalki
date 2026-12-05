"use client";

import { useState } from "react";
import ConsentModal from "./ConsentModal";
import WebcamCapture from "./WebcamCapture";
import MintableModal from "./MintableModal";
import {
  sha256,
  generateNonce,
  getTimestamp,
  pinFileToPinata,
  pinJSONToPinata,
  createCertificate,
} from "@/lib/notarization";
import { saveCertificateReference } from "@/lib/certificateStorage";

interface NotarizationButtonProps {
  content: string | Blob;
  contentType: "text" | "image" | "music";
  modelName?: string;
  prompt?: string;
  includePrompt?: boolean;
  walletAddress?: string;
}

export default function NotarizationButton({
  content,
  contentType,
  modelName = "AI Model",
  prompt,
  includePrompt = false,
  walletAddress: providedWalletAddress,
}: NotarizationButtonProps) {
  // Get wallet address from MetaMask if not provided
  const [walletAddress, setWalletAddress] = useState(providedWalletAddress || "");

  // Check for MetaMask wallet on mount if not provided
  if (!providedWalletAddress && typeof window !== "undefined") {
    const checkWallet = async () => {
      if (typeof (window as any).ethereum !== "undefined") {
        try {
          const accounts = await (window as any).ethereum.request({
            method: "eth_accounts",
          });
          if (accounts.length > 0) {
            setWalletAddress(accounts[0]);
          }
        } catch (error) {
          console.error("Error getting wallet:", error);
        }
      }
    };
    checkWallet();
  }
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [showWebcam, setShowWebcam] = useState(false);
  const [isNotarizing, setIsNotarizing] = useState(false);
  const [certificateCID, setCertificateCID] = useState<string>("");
  const [contentCID, setContentCID] = useState<string>("");
  const [biometricCID, setBiometricCID] = useState<string>("");
  const [showMintModal, setShowMintModal] = useState(false);

  const handleNotarize = () => {
    if (!walletAddress) {
      alert("Please connect your MetaMask wallet first!");
      return;
    }
    setShowConsentModal(true);
  };

  const handleConsentAccept = () => {
    setShowConsentModal(false);
    setShowWebcam(true);
  };

  const handleConsentDecline = () => {
    setShowConsentModal(false);
  };

  const handleDownloadContent = () => {
    if (contentType === "image" && content instanceof Blob) {
      // Download image directly
      const url = URL.createObjectURL(content);
      const link = document.createElement("a");
      link.href = url;
      link.download = `notarized-image-${Date.now()}.png`;
      link.click();
      URL.revokeObjectURL(url);
    } else if (typeof content === "string") {
      // Convert text to image (PNG)
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Set canvas size
      canvas.width = 800;
      const lineHeight = 24;
      const padding = 40;
      const maxWidth = canvas.width - (padding * 2);
      
      // Set font
      ctx.font = "16px monospace";
      
      // Word wrap text
      const words = content.split(" ");
      const lines: string[] = [];
      let currentLine = "";
      
      words.forEach(word => {
        const testLine = currentLine + word + " ";
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && currentLine !== "") {
          lines.push(currentLine);
          currentLine = word + " ";
        } else {
          currentLine = testLine;
        }
      });
      lines.push(currentLine);
      
      // Adjust canvas height
      canvas.height = (lines.length * lineHeight) + (padding * 2);
      
      // Redraw with proper size
      ctx.fillStyle = "#1a1a1a";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = "16px monospace";
      ctx.fillStyle = "#ffffff";
      
      lines.forEach((line, i) => {
        ctx.fillText(line, padding, padding + (i * lineHeight) + 20);
      });
      
      // Download
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = `notarized-text-${Date.now()}.png`;
          link.click();
          URL.revokeObjectURL(url);
        }
      }, "image/png");
    }
  };

  const handleWebcamCapture = async (biometricImage: Blob) => {
    setShowWebcam(false);
    setIsNotarizing(true);

    try {
      // Generate nonce and timestamp
      const nonce = generateNonce();
      const timestamp = getTimestamp();
      const consentTimestamp = getTimestamp();

      // Compute content hash
      const contentHash = await sha256(content);

      // Compute prompt hash if needed
      let promptHash: string | undefined;
      if (prompt) {
        const promptData = includePrompt ? prompt : `${prompt}||${nonce}||${timestamp}`;
        promptHash = await sha256(promptData);
      }

      // Pin content to IPFS
      let contentBlob: Blob;
      if (typeof content === "string") {
        contentBlob = new Blob([content], { type: "text/plain" });
      } else {
        contentBlob = content;
      }

      let contentFilename: string;
      if (contentType === "text") {
        contentFilename = `content-${Date.now()}.txt`;
      } else if (contentType === "music") {
        contentFilename = `music-${Date.now()}.wav`;
      } else {
        contentFilename = `content-${Date.now()}.png`;
      }
      const contentCID = await pinFileToPinata(contentBlob, contentFilename);

      // Pin biometric image to IPFS
      const biometricCID = await pinFileToPinata(
        biometricImage,
        `biometric-${Date.now()}.png`
      );

      // Create certificate with cryptographic proof
      const certificate = await createCertificate(
        contentCID,
        biometricCID,
        contentHash,
        nonce,
        timestamp,
        walletAddress,
        contentType,
        modelName,
        consentTimestamp,
        promptHash,
        includePrompt && prompt ? prompt : undefined
      );

      // Pin certificate to IPFS
      const certCID = await pinJSONToPinata(
        certificate,
        `certificate-${Date.now()}`
      );

      // Save certificate reference to localStorage (not the full data)
      saveCertificateReference(
        certCID,
        contentCID,
        walletAddress,
        contentType
      );

      setCertificateCID(certCID);
      setContentCID(contentCID);
      setBiometricCID(biometricCID);
      alert(
        `✅ Notarization successful!\n\nCertificate CID: ${certCID}\n\nContent CID: ${contentCID}\n\nBiometric CID: ${biometricCID}\n\nCheck your certificates dashboard!`
      );
    } catch (error) {
      console.error("Notarization error:", error);
      alert("Failed to notarize content. Please try again.");
    } finally {
      setIsNotarizing(false);
    }
  };

  if (certificateCID) {
    return (
      <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 space-y-3">
        <p className="text-green-300 font-semibold flex items-center space-x-2">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <span>✅ Successfully Notarized & Protected!</span>
        </p>
        
        {/* Content Link */}
        <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
          <p className="text-xs text-green-200 mb-2 font-semibold">
            📦 Content ({contentType === "image" ? "Image" : contentType === "music" ? "Music" : "Text"}):
          </p>
          <div className="bg-gray-800 rounded p-2 mb-2">
            <p className="text-xs text-gray-400 mb-1">CID:</p>
            <p className="text-xs text-purple-300 font-mono break-all">{contentCID}</p>
          </div>
          <a
            href={`https://gateway.pinata.cloud/ipfs/${contentCID}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-blue-400 hover:text-blue-300 underline flex items-center space-x-1"
          >
            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            <span>View on IPFS</span>
          </a>
        </div>

        {/* Certificate Link */}
        <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
          <p className="text-xs text-green-200 mb-2 font-semibold">📜 Certificate:</p>
          <div className="bg-gray-800 rounded p-2 mb-2">
            <p className="text-xs text-gray-400 mb-1">CID:</p>
            <p className="text-xs text-purple-300 font-mono break-all">{certificateCID}</p>
          </div>
          <a
            href={`https://gateway.pinata.cloud/ipfs/${certificateCID}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-blue-400 hover:text-blue-300 underline flex items-center space-x-1"
          >
            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>View on IPFS</span>
          </a>
        </div>

        {/* Biometric Link */}
        <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
          <p className="text-xs text-green-200 mb-2 font-semibold">📸 Biometric Verification Image:</p>
          <div className="bg-gray-800 rounded p-2 mb-2">
            <p className="text-xs text-gray-400 mb-1">CID:</p>
            <p className="text-xs text-purple-300 font-mono break-all">{biometricCID}</p>
          </div>
          <a
            href={`https://gateway.pinata.cloud/ipfs/${biometricCID}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-blue-400 hover:text-blue-300 underline flex items-center space-x-1"
          >
            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            <span>View on IPFS</span>
          </a>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-3 gap-2 pt-2">
          <button
            onClick={handleDownloadContent}
            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center space-x-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span>Download</span>
          </button>
          <button
            onClick={() => setShowMintModal(true)}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-3 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center space-x-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Mint NFT</span>
          </button>
          <a
            href="/marketplace"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center space-x-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <span>Publish</span>
          </a>
        </div>

        {/* Mintable Modal */}
        {showMintModal && <MintableModal onClose={() => setShowMintModal(false)} />}
      </div>
    );
  }

  return (
    <>
      <button
        onClick={handleNotarize}
        disabled={isNotarizing}
        className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center space-x-2"
      >
        {isNotarizing ? (
          <>
            <svg
              className="animate-spin h-4 w-4"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            <span>Notarizing...</span>
          </>
        ) : (
          <>
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
              />
            </svg>
            <span>Notarize & Protect</span>
          </>
        )}
      </button>

      {showConsentModal && (
        <ConsentModal
          onAccept={handleConsentAccept}
          onDecline={handleConsentDecline}
        />
      )}

      {showWebcam && (
        <WebcamCapture
          onCapture={handleWebcamCapture}
          onCancel={() => setShowWebcam(false)}
        />
      )}
    </>
  );
}
