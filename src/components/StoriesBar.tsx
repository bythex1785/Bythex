import React, { useRef, useState } from 'react';
import { User, Story } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Camera, Image as ImageIcon, X } from 'lucide-react';

interface StoriesBarProps {
  currentUser: User;
  stories: Story[];
  onViewProfile: (userId: string) => void;
  onViewStory: (story: Story) => void;
  onAddStory: (file: File) => void;
}

const StoriesBar: React.FC<StoriesBarProps> = ({ currentUser, stories, onViewProfile, onViewStory, onAddStory }) => {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const storageInputRef = useRef<HTMLInputElement>(null);
  const [showPicker, setShowPicker] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onAddStory(event.target.files[0]);
      setShowPicker(false);
    }
  };

  return (
    <div className="bg-white p-6 relative">
      <div className="flex gap-6 overflow-x-auto pb-2 scrollbar-hide">
        <div className="flex flex-col items-center gap-3 flex-shrink-0 relative">
          <button
            onClick={() => setShowPicker(true)}
            style={{ width: '150px', height: '209px' }}
            className="rounded-xl bg-neutral-100 flex flex-col items-center justify-center gap-1.5 hover:bg-neutral-200 transition-colors cursor-pointer group shadow-xs"
            title="Add Story"
          >
            <div className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center group-hover:scale-105 transition-transform">
              <Plus className="w-6 h-6" />
            </div>
            <span className="text-xs font-semibold text-neutral-700">Add Story</span>
          </button>
          <span className="text-sm text-neutral-600 font-medium truncate w-[150px] text-center">
            Your Story
          </span>
        </div>

        {/* Story Selection Modal / Popup */}
        <AnimatePresence>
          {showPicker && (
            <div className="absolute inset-0 z-20 bg-white/95 backdrop-blur-xs flex items-center justify-center px-6 gap-4">
              <div className="flex items-center gap-4 bg-neutral-50 p-4 rounded-2xl shadow-lg">
                <div className="font-display font-bold text-sm text-neutral-900 mr-2">Add Story From:</div>
                <button
                  onClick={() => cameraInputRef.current?.click()}
                  className="flex items-center gap-2 px-4 py-2.5 bg-black text-white rounded-xl text-xs font-semibold hover:bg-neutral-800 transition-colors cursor-pointer shadow-sm"
                >
                  <Camera className="w-4 h-4" />
                  <span>Camera</span>
                </button>
                <button
                  onClick={() => storageInputRef.current?.click()}
                  className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-semibold hover:bg-emerald-700 transition-colors cursor-pointer shadow-sm"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>Phone Storage</span>
                </button>
                <button
                  onClick={() => setShowPicker(false)}
                  className="p-2 text-neutral-500 hover:text-black rounded-lg hover:bg-neutral-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </AnimatePresence>

        {/* Hidden inputs */}
        <input 
          type="file" 
          ref={cameraInputRef}
          onChange={handleFileChange}
          accept="image/*,video/*"
          capture="environment"
          className="hidden"
        />
        <input 
          type="file" 
          ref={storageInputRef}
          onChange={handleFileChange}
          accept="image/*,video/*"
          className="hidden"
        />

        {stories.map((story) => (
          <div key={story.id} className="flex flex-col items-center gap-3 flex-shrink-0">
            <button
              onClick={() => onViewStory(story)}
              style={{ width: '150px', height: '208px' }}
              className="relative rounded-xl p-[3px] bg-gradient-to-tr from-pink-500 via-red-500 to-yellow-500 cursor-pointer"
            >
              <img
                src={story.image}
                alt={story.user.name}
                style={{ width: '150px', height: '208px' }}
                className="w-full h-full rounded-lg object-cover border-2 border-white"
              />
            </button>
            <span className="text-sm text-neutral-600 font-medium truncate w-[150px] text-center">
              {story.user.name === currentUser.name ? 'You' : story.user.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StoriesBar;

