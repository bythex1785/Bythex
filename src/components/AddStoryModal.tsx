import React, { useState } from 'react';
import { X, Crop, Type, Music, Play, Pause, Volume2 } from 'lucide-react';

interface AddStoryModalProps {
  imageFile: File;
  onClose: () => void;
  onPublish: (file: File, caption: string, trimStart?: number, trimEnd?: number, music?: string) => void;
}

const POPULAR_TRACKS = [
  { name: 'Cosmic Journey - Lo-Fi Beats (120 BPM)', duration: '0:15' },
  { name: 'Starlight Lullaby - Ambient (85 BPM)', duration: '0:15' },
  { name: 'Neon Horizon - Synthwave (128 BPM)', duration: '0:15' },
  { name: 'Acoustic Sunrise - Folk (95 BPM)', duration: '0:15' },
  { name: 'Cybernetic Pulse - Electronic (135 BPM)', duration: '0:15' },
];

export const AddStoryModal: React.FC<AddStoryModalProps> = ({ imageFile, onClose, onPublish }) => {
  const [caption, setCaption] = useState('');
  const [music, setMusic] = useState(POPULAR_TRACKS[0].name);
  const [musicSyncOffset, setMusicSyncOffset] = useState(0);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [startTime, setStartTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const isVideo = imageFile.type.startsWith('video/');
  const mediaUrl = URL.createObjectURL(imageFile);

  const handleMetadata = (e: React.SyntheticEvent<HTMLVideoElement, Event>) => {
    setDuration(e.currentTarget.duration);
  };

  return (
    <div className="fixed inset-0 z-[101] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl border border-neutral-100">
        <div className="flex items-center justify-between p-4 border-b border-neutral-100 bg-neutral-50/50">
          <h2 className="font-bold text-lg text-neutral-900 flex items-center gap-2">
            <Music className="w-5 h-5 text-purple-600" /> New Story with Music Sync
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-neutral-200 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 max-h-[80vh] overflow-y-auto">
          {isVideo ? (
            <video src={mediaUrl} className="w-full h-56 object-cover rounded-xl mb-4 shadow-sm" controls onLoadedMetadata={handleMetadata} />
          ) : (
            <img src={mediaUrl} alt="Preview" className="w-full h-56 object-cover rounded-xl mb-4 shadow-sm" />
          )}
          {isVideo && duration > 0 && (
            <div className="mb-4 p-3 bg-neutral-50 rounded-xl border border-neutral-200">
              <label className="block text-xs font-semibold mb-1 text-neutral-700">
                Trim segment: {startTime.toFixed(1)}s - {Math.min(startTime + 7, duration).toFixed(1)}s
              </label>
              <input
                type="range"
                min={0}
                max={Math.max(0, duration - 1)}
                step={0.1}
                value={startTime}
                onChange={(e) => setStartTime(parseFloat(e.target.value))}
                className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
              />
            </div>
          )}

          {/* Music Sync Section */}
          <div className="mb-4 p-3.5 bg-purple-50/50 rounded-xl border border-purple-100">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-purple-900 flex items-center gap-1.5">
                <Music className="w-3.5 h-3.5 text-purple-600" /> Background Track & Beat Sync
              </label>
              <button
                type="button"
                onClick={() => setIsPlayingPreview(!isPlayingPreview)}
                className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors shadow-sm"
              >
                {isPlayingPreview ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                {isPlayingPreview ? 'Pause Audio' : 'Preview Beat'}
              </button>
            </div>

            <select
              value={music}
              onChange={(e) => setMusic(e.target.value)}
              className="w-full p-2.5 bg-white border border-purple-200 rounded-xl text-sm font-medium text-neutral-800 mb-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              {POPULAR_TRACKS.map(track => (
                <option key={track.name} value={track.name}>
                  🎵 {track.name}
                </option>
              ))}
            </select>

            <div className="space-y-1">
              <div className="flex justify-between text-xs text-purple-900 font-medium">
                <span>Music Sync Offset / Drop Timing</span>
                <span className="font-mono font-bold text-purple-700">+{musicSyncOffset.toFixed(1)}s</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                step={0.5}
                value={musicSyncOffset}
                onChange={(e) => setMusicSyncOffset(parseFloat(e.target.value))}
                className="w-full h-2 bg-purple-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
              />
              <div className="flex justify-between text-[10px] text-neutral-400 font-mono">
                <span>0s (Start)</span>
                <span>5s (Mid Beat)</span>
                <span>10s</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Add a captivating caption..."
              className="w-full p-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
        </div>
        <div className="p-4 border-t border-neutral-100 flex justify-end gap-2 bg-neutral-50/50">
          <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-neutral-600 hover:bg-neutral-200/60 rounded-xl transition-colors">Cancel</button>
          <button 
            onClick={() => {
              const fullMusicString = `${music} (Sync: +${musicSyncOffset}s)`;
              onPublish(imageFile, caption, isVideo ? startTime : undefined, isVideo ? Math.min(startTime + 7, duration) : undefined, fullMusicString);
              onClose();
            }}
            className="px-5 py-2 text-sm font-semibold bg-black text-white rounded-xl hover:bg-neutral-800 transition-colors shadow-sm"
          >
            Publish Story 🚀
          </button>
        </div>
      </div>
    </div>
  );
};
