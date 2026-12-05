"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";

interface WebcamCaptureProps {
  onCapture: (imageBlob: Blob) => void;
  onCancel: () => void;
}

export default function WebcamCapture({ onCapture, onCancel }: WebcamCaptureProps) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [mounted, setMounted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  useEffect(() => {
    // Start webcam
    navigator.mediaDevices
      .getUserMedia({ video: { width: 640, height: 480 } })
      .then((mediaStream) => {
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      })
      .catch((err) => {
        console.error("Webcam access error:", err);
        alert("Failed to access webcam. Please grant camera permissions.");
        onCancel();
      });

    return () => {
      // Cleanup
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const captureImage = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");

    if (!context) return;

    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw current video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convert to blob
    canvas.toBlob((blob) => {
      if (blob) {
        // Stop the stream
        if (stream) {
          stream.getTracks().forEach((track) => track.stop());
        }
        onCapture(blob);
      }
    }, "image/png");
  };

  const modalContent = (
    <div className="fixed inset-0 bg-black/90 z-[9999] flex items-center justify-center p-4">
      <div className="bg-gray-800 rounded-2xl p-8 max-w-2xl w-full">
        <h2 className="text-2xl font-bold text-white mb-4">Webcam Verification</h2>
        
        <p className="text-gray-300 mb-6">Take a photo to verify human interaction</p>

        <div className="relative bg-black rounded-lg overflow-hidden mb-6">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="w-full h-auto"
          />
          <canvas ref={canvasRef} className="hidden" />
        </div>

        <div className="flex space-x-4">
          <button
            onClick={captureImage}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            Capture Photo
          </button>
          <button
            onClick={() => {
              if (stream) {
                stream.getTracks().forEach((track) => track.stop());
              }
              onCancel();
            }}
            className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-semibold transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );

  // Only render on client-side and use portal to render at document.body level
  if (!mounted) return null;
  return createPortal(modalContent, document.body);
}
