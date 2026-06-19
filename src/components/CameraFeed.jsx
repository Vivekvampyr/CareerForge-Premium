import React, { useEffect, useRef, useState } from 'react';
import { Video, VideoOff, Mic, MicOff, AlertCircle } from 'lucide-react';

export default function CameraFeed({ isRecording, onStreamActive }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [error, setError] = useState(null);
  const [videoMuted, setVideoMuted] = useState(false);
  const [audioMuted, setAudioMuted] = useState(false);
  const animationRef = useRef(null);

  // Initialize webcam & mic
  useEffect(() => {
    let activeStream = null;

    async function enableStream() {
      try {
        const constraints = { video: true, audio: true };
        const userStream = await navigator.mediaDevices.getUserMedia(constraints);
        activeStream = userStream;
        setStream(userStream);
        setError(null);

        if (videoRef.current) {
          videoRef.current.srcObject = userStream;
        }

        if (onStreamActive) {
          onStreamActive(userStream);
        }

        // Set up Audio Visualizer
        setupVisualizer(userStream);
      } catch (err) {
        console.warn('Webcam/Mic access denied or unavailable: ', err);
        setError('Camera or Microphone access was denied or is unavailable. Running in simulated environment.');
      }
    }

    enableStream();

    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach((track) => track.stop());
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  const setupVisualizer = (mediaStream) => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;

      const audioContext = new AudioContext();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(mediaStream);
      
      source.connect(analyser);
      analyser.fftSize = 64;
      
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');

      const draw = () => {
        if (!canvasRef.current) return;
        const width = canvas.width;
        const height = canvas.height;

        animationRef.current = requestAnimationFrame(draw);
        analyser.getByteFrequencyData(dataArray);

        ctx.clearRect(0, 0, width, height);

        const barWidth = (width / bufferLength) * 1.5;
        let barHeight;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          barHeight = dataArray[i] / 2;

          // Gradient color matching brand styles
          const gradient = ctx.createLinearGradient(0, height, 0, 0);
          gradient.addColorStop(0, '#8b5cf6'); // Brand-500
          gradient.addColorStop(1, '#ec4899'); // Pink-500

          ctx.fillStyle = gradient;
          
          // Draw symmetric bars
          const heightOffset = height - barHeight;
          ctx.fillRect(x, heightOffset / 2, barWidth - 2, barHeight);
          
          x += barWidth;
        }
      };

      draw();
    } catch (e) {
      console.warn("Failed to initialize audio visualizer context: ", e);
    }
  };

  const toggleVideo = () => {
    if (stream) {
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setVideoMuted(!videoTrack.enabled);
      }
    }
  };

  const toggleAudio = () => {
    if (stream) {
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setAudioMuted(!audioTrack.enabled);
      }
    }
  };

  return (
    <div className="relative w-full aspect-video bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 shadow-lg group">
      {/* Live Video Feed */}
      {!error && !videoMuted ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover scale-x-[-1]" // mirror effect
        />
      ) : (
        /* Mock / Placeholder Visual Feed */
        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 p-6 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 relative">
            <VideoOff className="w-6 h-6" />
            <div className="absolute inset-0 rounded-full border border-brand-500/20 animate-ping" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-200">
              {error ? 'Simulated AI Room Node' : 'Camera Feed Muted'}
            </div>
            <div className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
              {error ? 'Simulating feed. You can still complete mock interview using text inputs.' : 'Turn camera back on using the control buttons below.'}
            </div>
          </div>
        </div>
      )}

      {/* Recording indicator dot */}
      {isRecording && (
        <div className="absolute top-4 left-4 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-600/90 text-[10px] font-bold tracking-wider text-white shadow-lg animate-pulse z-10 uppercase">
          <span className="w-1.5 h-1.5 bg-white rounded-full" />
          REC ACTIVE
        </div>
      )}

      {/* Dynamic Overlay sound visualizer */}
      <div className="absolute bottom-4 left-4 right-16 h-8 bg-slate-950/40 backdrop-blur-sm rounded-lg border border-white/5 flex items-center px-3 z-10">
        <canvas ref={canvasRef} width="300" height="24" className="w-full h-6 opacity-80" />
      </div>

      {/* Control overlay menu */}
      <div className="absolute bottom-4 right-4 flex flex-col gap-1.5 z-10 opacity-30 group-hover:opacity-100 transition-opacity">
        <button
          onClick={toggleVideo}
          disabled={!!error}
          className={`p-2 rounded-lg backdrop-blur-md shadow-md text-white transition-colors border ${
            videoMuted 
              ? 'bg-rose-600 border-rose-500/30 hover:bg-rose-500' 
              : 'bg-slate-950/60 border-white/10 hover:bg-slate-900/80'
          }`}
          title={videoMuted ? 'Start Camera' : 'Stop Camera'}
        >
          {videoMuted ? <VideoOff className="w-4 h-4" /> : <Video className="w-4 h-4" />}
        </button>
        <button
          onClick={toggleAudio}
          disabled={!!error}
          className={`p-2 rounded-lg backdrop-blur-md shadow-md text-white transition-colors border ${
            audioMuted 
              ? 'bg-rose-600 border-rose-500/30 hover:bg-rose-500' 
              : 'bg-slate-950/60 border-white/10 hover:bg-slate-900/80'
          }`}
          title={audioMuted ? 'Unmute Mic' : 'Mute Mic'}
        >
          {audioMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
