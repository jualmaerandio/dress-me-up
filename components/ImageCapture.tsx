
import React, { useRef, useState } from 'react';

interface ImageCaptureProps {
  onImageReady: (base64: string) => void;
}

const ImageCapture: React.FC<ImageCaptureProps> = ({ onImageReady }) => {
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (readerEvent) => {
        const base64 = readerEvent.target?.result as string;
        onImageReady(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    setShowCamera(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access camera.");
      setShowCamera(false);
    }
  };

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const base64 = canvasRef.current.toDataURL('image/jpeg');
        
        // Stop camera stream
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        
        onImageReady(base64);
        setShowCamera(false);
      }
    }
  };

  if (showCamera) {
    return (
      <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          className="w-full h-auto max-h-[80vh] object-cover"
        />
        <canvas ref={canvasRef} className="hidden" />
        <div className="mt-8 flex space-x-4">
          <button 
            onClick={() => setShowCamera(false)}
            className="px-6 py-3 rounded-full bg-zinc-800 text-white font-bold hover:bg-zinc-700 transition"
          >
            Cancel
          </button>
          <button 
            onClick={takePhoto}
            className="w-16 h-16 rounded-full bg-white border-4 border-zinc-400 flex items-center justify-center hover:scale-110 transition active:scale-95"
          >
            <div className="w-12 h-12 rounded-full border-2 border-zinc-900" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="cursor-pointer group flex flex-col items-center justify-center p-12 border-2 border-dashed border-zinc-800 rounded-3xl hover:border-amber-400/50 hover:bg-zinc-900 transition-all duration-300">
          <div className="w-16 h-16 rounded-2xl bg-zinc-900 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-zinc-500 group-hover:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
          </div>
          <span className="text-zinc-400 font-bold group-hover:text-white transition-colors">Upload Photo</span>
          <span className="text-xs text-zinc-600 mt-1">PNG, JPG up to 10MB</span>
          <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
        </label>

        <button 
          onClick={startCamera}
          className="group flex flex-col items-center justify-center p-12 border-2 border-zinc-800 rounded-3xl hover:border-amber-400/50 hover:bg-zinc-900 transition-all duration-300"
        >
          <div className="w-16 h-16 rounded-2xl bg-zinc-900 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-zinc-500 group-hover:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 012 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <span className="text-zinc-400 font-bold group-hover:text-white transition-colors">Take Photo</span>
          <span className="text-xs text-zinc-600 mt-1">Using device camera</span>
        </button>
      </div>
    </div>
  );
};

export default ImageCapture;
