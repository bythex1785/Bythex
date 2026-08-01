import React, { useState } from 'react';
import { X, Crop, Type } from 'lucide-react';

interface AddStoryModalProps {
  imageFile: File;
  onClose: () => void;
  onPublish: (file: File, caption: string, trimStart?: number, trimEnd?: number, music?: string) => void;
}

export const AddStoryModal: React.FC<AddStoryModalProps> = ({ imageFile, onClose, onPublish }) => {
  const [caption, setCaption] = useState('');
  const [music, setMusic] = useState('');
  const [startTime, setStartTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const isVideo = imageFile.type.startsWith('video/');
  const mediaUrl = URL.createObjectURL(imageFile);

  const handleMetadata = (e: React.SyntheticEvent<HTMLVideoElement, Event>) => {
    setDuration(e.currentTarget.duration);
  };

  return (
    <div className="fixed inset-0 z-[101] flex items-center justify-center bg-black/80 p-4">
      <div className="bg-white rounded-xl w-full max-w-lg overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="font-bold text-lg">New Story</h2>
          <button onClick={onClose} className="p-1 hover:bg-neutral-100 rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4">
          {isVideo ? (
            <video src={mediaUrl} className="w-full h-64 object-cover rounded-lg mb-4" controls onLoadedMetadata={handleMetadata} />
          ) : (
            <img src={mediaUrl} alt="Preview" className="w-full h-64 object-cover rounded-lg mb-4" />
          )}
          {isVideo && duration > 0 && (
            <div className="mb-4 p-2 bg-neutral-100 rounded-lg">
              <label className="block text-xs font-medium mb-1">
                Trim segment: {startTime.toFixed(1)}s - {Math.min(startTime + 7, duration).toFixed(1)}s
              </label>
              <input
                type="range"
                min={0}
                max={Math.max(0, duration - 1)}
                step={0.1}
                value={startTime}
                onChange={(e) => setStartTime(parseFloat(e.target.value))}
                className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-black"
              />
            </div>
          )}
          <div className="flex gap-2 mb-4 text-sm text-neutral-500">
            <button className="flex items-center gap-1 hover:text-black">
              <Crop className="w-4 h-4" /> Crop
            </button>
            <button className="flex items-center gap-1 hover:text-black">
              <Type className="w-4 h-4" /> Add Text
            </button>
          </div>
          <input
            type="text"
            value={music}
            onChange={(e) => setMusic(e.target.value)}
            placeholder="Add music..."
            className="w-full p-2 border rounded-lg mb-2"
          />
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Add a caption..."
            className="w-full p-2 border rounded-lg"
          />
        </div>
        <div className="p-4 border-t flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-neutral-600 hover:bg-neutral-100 rounded-lg">Cancel</button>
          <button 
            onClick={() => {
              onPublish(imageFile, caption, isVideo ? startTime : undefined, isVideo ? Math.min(startTime + 7, duration) : undefined, music);
              onClose();
            }}
            className="px-4 py-2 text-sm font-semibold bg-black text-white rounded-lg hover:bg-neutral-800"
          >
            Publish
          </button>
        </div>
      </div>
    </div>
  );
};
