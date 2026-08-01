import React, { useRef } from 'react';
import { User, Story } from '../types';
import { motion } from 'motion/react';
import { Plus, Camera } from 'lucide-react';

interface StoriesBarProps {
  currentUser: User;
  stories: Story[];
  onViewProfile: (userId: string) => void;
  onViewStory: (story: Story) => void;
  onAddStory: (file: File) => void;
}

const StoriesBar: React.FC<StoriesBarProps> = ({ currentUser, stories, onViewProfile, onViewStory, onAddStory }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCameraCapture = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onAddStory(event.target.files[0]);
    }
  };

  return (
    <div className="bg-white border-b border-neutral-200 p-4">
      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
        <div className="flex flex-col items-center gap-2 flex-shrink-0">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-16 h-16 rounded-lg bg-neutral-100 flex items-center justify-center border border-neutral-200 hover:bg-neutral-200 transition-colors"
          >
            <Camera className="w-6 h-6 text-neutral-500" />
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleCameraCapture}
              accept="image/*"
              capture="environment"
              className="hidden"
            />
          </button>
          <span className="text-xs text-neutral-600 font-medium truncate w-16 text-center">
            Add
          </span>
        </div>
        {stories.map((story) => (
          <div key={story.id} className="flex flex-col items-center gap-2 flex-shrink-0">
            <button
              onClick={() => onViewStory(story)}
              className="relative w-16 h-16 rounded-lg p-[2px] bg-gradient-to-tr from-pink-500 via-red-500 to-yellow-500"
            >
              <img
                src={story.image}
                alt={story.user.name}
                className="w-full h-full rounded-md object-cover border-2 border-white"
              />
            </button>
            <span className="text-xs text-neutral-600 font-medium truncate w-16 text-center">
              {story.user.name === currentUser.name ? 'You' : story.user.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StoriesBar;
