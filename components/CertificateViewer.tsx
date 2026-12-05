"use client";

import { useState } from "react";
import { StoredCertificate } from "@/lib/certificateStorage";
import { embedCertificateIntoImage, createVisualProof } from "@/lib/steganography";

interface CertificateViewerProps {
  certificate: StoredCertificate;
  onClose: () => void;
  onDownloadPDF: () => void;
}

export default function CertificateViewer({ certificate, onClose, onDownloadPDF }: CertificateViewerProps) {
  const [isEmbedding, setIsEmbedding] = useState(false);
  
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };
  
  const handleDownloadSteganographicImage = async () => {
    if (!certificate.previewUrl) {
      alert('No image available for this certificate');
      return;
    }
    
    setIsEmbedding(true);
    
    try {
      // Fetch the original image
      const response = await fetch(certificate.previewUrl);
      const imageBlob = await response.blob();
      
      // Prepare certificate data for embedding
      const certificateData = {
        contentHash: certificate.contentHash,
        promptHash: certificate.promptHash || '',
        walletAddress: certificate.walletAddress,
        timestamp: certificate.timestamp,
        nonce: certificate.nonce,
        chainOfTrustHash: certificate.cryptographicProof.chainOfTrustHash,
        signature: certificate.cryptographicProof.signature,
      };
      
      // Embed certificate into image with Merkle tree
      const embeddedImage = await embedCertificateIntoImage(imageBlob, certificateData);
      
      // Create download link
      const url = URL.createObjectURL(embeddedImage);
      const a = document.createElement('a');
      a.href = url;
      a.download = `proof-of-art-embedded-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      alert('✅ Image with embedded certificate downloaded!\n\nThe certificate metadata and Merkle tree nodes have been embedded into the image chunks using steganography.');
    } catch (error) {
      console.error('Error embedding certificate:', error);
      alert('Failed to embed certificate into image. Please try again.');
    } finally {
      setIsEmbedding(false);
    }
  };
  
  const handleDownloadVisualProof = async () => {
    if (!certificate.previewUrl) {
      alert('No image available for this certificate');
      return;
    }
    
    setIsEmbedding(true);
    
    try {
      // Fetch the original image
      const response = await fetch(certificate.previewUrl);
      const imageBlob = await response.blob();
      
      // Prepare certificate data
      const certificateData = {
        contentHash: certificate.contentHash,
        walletAddress: certificate.walletAddress,
        timestamp: certificate.timestamp,
        chainOfTrustHash: certificate.cryptographicProof.chainOfTrustHash,
        signature: certificate.cryptographicProof.signature,
      };
      
      // Create visual proof
      const visualProof = await createVisualProof(imageBlob, certificateData);
      
      // Create download link
      const url = URL.createObjectURL(visualProof);
      const a = document.createElement('a');
      a.href = url;
      a.download = `proof-of-art-visual-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      alert('✅ Visual proof image downloaded!');
    } catch (error) {
      console.error('Error creating visual proof:', error);
      alert('Failed to create visual proof. Please try again.');
    } finally {
      setIsEmbedding(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 overflow-y-auto">
      <div className="min-h-screen flex items-start justify-center p-4 py-8">
        <div className="bg-gray-900 rounded-2xl w-full max-w-4xl border border-gray-700 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Proof-of-Art Certificate</h2>
              <p className="text-sm text-gray-400">Verified on IPFS</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-gray-800 rounded-lg"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content Preview */}
        {(certificate.previewUrl || certificate.contentPreview) && (
          <div className="p-6 border-b border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-4">Content Preview</h3>
            {certificate.previewUrl ? (
              <img src={certificate.previewUrl} alt="Generated content" className="w-full max-h-96 object-contain rounded-lg bg-black/50" />
            ) : (
              <div className="bg-gray-800 rounded-lg p-4">
                <p className="text-gray-300 text-sm font-mono">{certificate.contentPreview}</p>
              </div>
            )}
          </div>
        )}

        {/* Certificate Details */}
        <div className="p-6 space-y-6">
          {/* Basic Info */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-gray-800/50 rounded-lg p-4">
              <p className="text-xs text-gray-400 mb-1">Certificate CID (IPFS)</p>
              <p className="text-sm text-white font-mono break-all">{certificate.certificateCID || certificate.id}</p>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-4">
              <p className="text-xs text-gray-400 mb-1">Timestamp</p>
              <p className="text-sm text-white">{new Date(certificate.timestamp).toLocaleString()}</p>
            </div>
          </div>

          {/* Creator Identity */}
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold text-blue-300">Creator Wallet Address</p>
              <button
                onClick={() => copyToClipboard(certificate.walletAddress)}
                className="text-blue-400 hover:text-blue-300 text-xs"
              >
                Copy
              </button>
            </div>
            <p className="text-sm text-white font-mono break-all">{certificate.walletAddress}</p>
          </div>

          {/* Original Prompt */}
          {certificate.prompt && (
            <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
              <p className="text-sm font-semibold text-purple-300 mb-2">Original Prompt</p>
              <p className="text-sm text-white">{certificate.prompt}</p>
            </div>
          )}

          {/* Cryptographic Proof */}
          <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
            <p className="text-sm font-semibold text-green-300 mb-3">✅ Cryptographic Proof</p>
            
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-400 mb-1">Content Hash (SHA-256)</p>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-white font-mono break-all flex-1">{certificate.contentHash}</p>
                  <button
                    onClick={() => copyToClipboard(certificate.contentHash)}
                    className="text-green-400 hover:text-green-300 text-xs ml-2"
                  >
                    Copy
                  </button>
                </div>
              </div>

              {certificate.promptHash && (
                <div>
                  <p className="text-xs text-gray-400 mb-1">Prompt Hash (SHA-256)</p>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-white font-mono break-all flex-1">{certificate.promptHash}</p>
                    <button
                      onClick={() => copyToClipboard(certificate.promptHash!)}
                      className="text-green-400 hover:text-green-300 text-xs ml-2"
                    >
                      Copy
                    </button>
                  </div>
                </div>
              )}

              <div>
                <p className="text-xs text-gray-400 mb-1">Chain-of-Trust Hash</p>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-white font-mono break-all flex-1">{certificate.cryptographicProof.chainOfTrustHash}</p>
                  <button
                    onClick={() => copyToClipboard(certificate.cryptographicProof.chainOfTrustHash)}
                    className="text-green-400 hover:text-green-300 text-xs ml-2"
                  >
                    Copy
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs text-gray-400 mb-1">MetaMask Signature (EIP-191)</p>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-white font-mono break-all flex-1">{certificate.cryptographicProof.signature.substring(0, 50)}...</p>
                  <button
                    onClick={() => copyToClipboard(certificate.cryptographicProof.signature)}
                    className="text-green-400 hover:text-green-300 text-xs ml-2"
                  >
                    Copy
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs text-gray-400 mb-1">Nonce</p>
                <p className="text-xs text-white font-mono">{certificate.nonce}</p>
              </div>
            </div>
          </div>

          {/* IPFS Links */}
          <div className="bg-gray-800/50 rounded-lg p-4">
            <p className="text-sm font-semibold text-white mb-3">📦 IPFS Storage</p>
            
            <div className="space-y-2">
              <div>
                <p className="text-xs text-gray-400 mb-1">Content CID</p>
                <a
                  href={`https://gateway.pinata.cloud/ipfs/${certificate.contentCID}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-400 hover:text-blue-300 break-all underline"
                >
                  {certificate.contentCID}
                </a>
              </div>
              
              <div>
                <p className="text-xs text-gray-400 mb-1">Biometric Image CID</p>
                <a
                  href={`https://gateway.pinata.cloud/ipfs/${certificate.biometricImageCID}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-400 hover:text-blue-300 break-all underline"
                >
                  {certificate.biometricImageCID}
                </a>
              </div>
            </div>
          </div>

          {/* Model Info */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-gray-800/50 rounded-lg p-4">
              <p className="text-xs text-gray-400 mb-1">Content Type</p>
              <p className="text-sm text-white capitalize">{certificate.modelInfo.type}</p>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-4">
              <p className="text-xs text-gray-400 mb-1">AI Model</p>
              <p className="text-sm text-white">{certificate.modelInfo.model}</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="p-6 border-t border-gray-700 space-y-4">
          {/* Steganography Section */}
          {certificate.previewUrl && (
            <div className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-500/30 rounded-xl p-4">
              <div className="flex items-start space-x-3 mb-3">
                <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-purple-300 mb-1">🔐 Steganography-based Integrity</h3>
                  <p className="text-xs text-gray-400">
                    Embed certificate data and Merkle tree nodes into the image using LSB steganography. 
                    Each chunk can be verified independently for tamper detection.
                  </p>
                </div>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={handleDownloadSteganographicImage}
                  disabled={isEmbedding}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-2.5 px-4 rounded-lg font-semibold transition-colors flex items-center justify-center space-x-2 text-sm"
                >
                  {isEmbedding ? (
                    <>
                      <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>Embedding...</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span>Embedded Image</span>
                    </>
                  )}
                </button>
                
                <button
                  onClick={handleDownloadVisualProof}
                  disabled={isEmbedding}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-2.5 px-4 rounded-lg font-semibold transition-colors flex items-center justify-center space-x-2 text-sm"
                >
                  {isEmbedding ? (
                    <>
                      <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      <span>Visual Proof</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
          
          {/* Standard Actions */}
          <div className="flex gap-4">
            <button
              onClick={onDownloadPDF}
              className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-3 px-6 rounded-xl font-semibold transition-colors flex items-center justify-center space-x-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>Download PDF Certificate</span>
            </button>
            <button
              onClick={onClose}
              className="bg-gray-700 hover:bg-gray-600 text-white py-3 px-6 rounded-xl font-semibold transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}
