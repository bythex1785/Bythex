import React from 'react';
import { Interaction } from '../types';
import { Heart, Repeat } from 'lucide-react';

interface ActivityViewProps {
  interactions: Interaction[];
}

export const ActivityView: React.FC<ActivityViewProps> = ({ interactions }) => {
  return (
    <div className="flex flex-col flex-1 border-r border-neutral-200 bg-neutral-50/20 max-h-screen overflow-y-auto min-h-screen pb-24">
      <header className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-neutral-200 z-10 px-5 py-4 flex items-center">
        <h1 className="font-display font-medium text-lg text-neutral-900 tracking-tight">Activity</h1>
      </header>
      <div className="p-4 md:p-5 flex flex-col gap-1">
        {interactions.length > 0 ? (
          interactions.map((interaction) => (
            <div key={interaction.id} className="bg-white p-4 border border-neutral-200 rounded-xl flex items-start gap-4">
              {interaction.type === 'like' ? (
                <Heart className="w-5 h-5 text-red-500 mt-0.5" />
              ) : (
                <Repeat className="w-5 h-5 text-green-500 mt-0.5" />
              )}
              <div className="flex-1">
                <p className="text-sm text-neutral-800">
                  You {interaction.type === 'like' ? 'liked' : 'reposted'} a post by @{interaction.post.user.username}
                </p>
                <p className="text-xs text-neutral-500 mt-1">{new Date(interaction.createdAt).toLocaleString()}</p>
                <div className="mt-2 text-xs text-neutral-600 bg-neutral-50 p-2 rounded-lg border border-neutral-100">
                  "{interaction.post.content.slice(0, 50)}..."
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12 text-neutral-500">No activity yet.</div>
        )}
      </div>
    </div>
  );
};
