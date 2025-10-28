import React from 'react';
import { X, Play, Pause, Volume2, VolumeX, Loader2 } from 'lucide-react';
import Hls from 'hls.js';
import { StreamingData } from '../utils/videoUtils';

interface StreamingModalProps {
  isOpen: boolean;
  onClose: () => void;
  content: {
    title: string;
    type: string;
    videoUrl?: string;
    isLive?: boolean;
    streamingData?: StreamingData;
  };
}

const StreamingModal: React.FC<StreamingModalProps> = ({ isOpen, onClose, content }) => {
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [isMuted, setIsMuted] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const hlsRef = React.useRef<Hls | null>(null);

  // Determine content type and loading state
  const isTrailer = content.streamingData?.type === 'trailer';
  const isFullMovie = content.streamingData?.type === 'full';
  const displayTitle = content.streamingData?.title || content.title;

  React.useEffect(() => {
    if (!isOpen) {
      setIsPlaying(false);
      setIsLoading(false);
      // Clean up HLS instance
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    } else {
      // Set loading state for full movies
      if (isFullMovie) {
        setIsLoading(true);
        // Simulate loading delay for full movies (they often take time to load)
        const timer = setTimeout(() => setIsLoading(false), 2000);
        return () => clearTimeout(timer);
      }

      // Initialize HLS for live streams
      if (content.videoUrl && content.isLive && Hls.isSupported() && videoRef.current) {
        const hls = new Hls();
        hlsRef.current = hls;

        hls.loadSource(content.videoUrl);
        hls.attachMedia(videoRef.current);

        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          setIsLoading(false);
        });

        hls.on(Hls.Events.ERROR, (event, data) => {
          console.error('HLS error:', data);
          setIsLoading(false);
        });
      }
    }
  }, [isOpen, content.videoUrl, content.isLive, isFullMovie]);

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-10 text-white hover:text-red-500 transition-colors"
      >
        <X size={32} />
      </button>

      <div className="relative w-full h-full max-w-6xl max-h-screen">
        {/* Loading overlay for full movies */}
        {isLoading && isFullMovie && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-10">
            <div className="text-center text-white">
              <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4" />
              <p className="text-lg font-semibold">Loading Full Movie...</p>
              <p className="text-sm text-gray-300 mt-2">This may take a few moments</p>
            </div>
          </div>
        )}

        {content.videoUrl && content.videoUrl.includes('youtube.com/embed') ? (
          <iframe
            src={content.videoUrl}
            className="w-full h-full"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title={isTrailer ? `${content.title} Trailer` : displayTitle}
          ></iframe>
        ) : content.videoUrl && content.videoUrl.includes('vidsrc.me') ? (
          // Handle VidSrc embed for full movies
          <iframe
            src={content.videoUrl}
            className="w-full h-full"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title={displayTitle}
            onLoad={() => setIsLoading(false)}
          ></iframe>
        ) : (
          <video
            ref={videoRef}
            className="w-full h-full object-contain"
            controls={false}
            poster="https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=1920"
          >
            {content.videoUrl && <source src={content.videoUrl} type="video/mp4" />}
            Your browser does not support the video tag.
          </video>
        )}

        {/* Custom Controls - Only show for non-YouTube videos */}
        {!(content.videoUrl && content.videoUrl.includes('youtube.com/embed')) && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={handlePlayPause}
                  className="w-12 h-12 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center transition-colors"
                >
                  {isPlaying ? <Pause size={24} /> : <Play size={24} />}
                </button>

                <button
                  onClick={handleMute}
                  className="w-10 h-10 bg-gray-800/50 hover:bg-gray-700/50 rounded-full flex items-center justify-center transition-colors"
                >
                  {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                </button>
              </div>

              <div className="text-white">
                <h3 className="text-lg font-semibold">{displayTitle}</h3>
                <p className="text-sm text-gray-300">
                  {isFullMovie ? 'Full Movie' : isTrailer ? 'Trailer' : content.type}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StreamingModal;
