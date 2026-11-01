import React, { useRef, useState } from 'react';
import { Story, User, Comment } from '../types';
import { X, ChevronLeft, Share2, Maximize, Volume2, VolumeX, MessageSquare } from 'lucide-react';

interface StoryViewerProps {
  story: Story;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
  onReact: (user: User, emoji: string) => void;
  onAddComment: (storyId: string, content: string) => void;
}

export const StoryViewer: React.FC<StoryViewerProps> = ({ story, onClose, onNext, onPrev, onReact, onAddComment }) => {
  const [progress, setProgress] = React.useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [comment, setComment] = useState('');
  const reactions = ['😂', '😍', '🔥', '👍', '😢'];
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const onReactRef = React.useRef(onReact);
  React.useEffect(() => {
    onReactRef.current = onReact;
  }, [onReact]);

  const toggleFullscreen = () => {
    if (!videoRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      videoRef.current.requestFullscreen();
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleShare = () => {
    const deepLink = `${window.location.origin}/story/${story.id}`;
    navigator.clipboard.writeText(deepLink);
  };

  React.useEffect(() => {
    setProgress(0);
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setTimeout(() => {
            onNext();
          }, 0);
          return 0;
        }
        return prev + 1; // 1% per 50ms = 5s total
      });
    }, 50);

    return () => clearInterval(timer);
  }, [story, onNext]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-3xl">
      <div 
        className="relative bg-black rounded-lg overflow-hidden" 
        style={{ width: '785px', height: '471px' }}
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-neutral-700 z-20">
          <div className="h-full bg-white transition-all duration-50 ease-linear" style={{ width: `${progress}%` }} />
        </div>
        <button 
          onClick={onPrev} 
          className="absolute top-4 left-4 z-10 text-white p-2 hover:bg-white/10 rounded-full transition-colors"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button 
          onClick={toggleFullscreen}
          className="absolute top-4 right-24 z-10 text-white p-2 hover:bg-white/10 rounded-full transition-colors"
        >
          <Maximize className="w-6 h-6" />
        </button>
        <button 
          onClick={toggleMute}
          className="absolute top-4 right-[8.5rem] z-10 text-white p-2 hover:bg-white/10 rounded-full transition-colors"
        >
          {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
        </button>
        <button 
          onClick={handleShare}
          className="absolute top-4 right-[4.5rem] z-10 text-white p-2 hover:bg-white/10 rounded-full transition-colors"
        >
          <Share2 className="w-6 h-6" />
        </button>
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 z-10 text-white p-2 hover:bg-white/10 rounded-full transition-colors"
        >
          <X className="w-8 h-8" />
        </button>
        {story.video ? (
          <video 
            ref={videoRef}
            src={story.video} 
            className="w-full h-full object-cover" 
            autoPlay 
            muted={isMuted}
            playsInline
          />
        ) : (
          <img 
            src={story.image} 
            alt={story.user.name} 
            className="w-full h-full object-cover" 
          />
        )}
        <div className="absolute bottom-6 left-6 text-white font-bold text-lg">
          {story.user.name}
          <span className="ml-2 text-sm text-neutral-300 font-normal">{story.createdAt}</span>
          {story.caption && <p className="text-base font-normal mt-2 text-white/90">{story.caption}</p>}
          {story.music && <p className="text-sm font-normal mt-1 text-white/70 italic">🎵 {story.music}</p>}
        </div>
        <div className="absolute bottom-6 right-6 flex gap-2 bg-black/50 backdrop-blur-md p-2 rounded-full">
          {reactions.map(emoji => (
            <button key={emoji} onClick={() => onReactRef.current(story.user, emoji)} className="text-xl hover:scale-125 transition-transform">{emoji}</button>
          ))}
        </div>
      </div>
    </div>
  );
};
