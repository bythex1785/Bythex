/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  username: string; // e.g. "amelia_codes"
  name: string;     // e.g. "Amelia Chen"
  avatar: string;   // avatar URL or placeholder SVG representation
  banner: string;   // profile banner image URL
  bio: string;      // biography
  website?: string; // external site
  location?: string;
  followersCount: number;
  followingCount: number;
  isVerified: boolean;
  joinedDate: string;
  isActive?: boolean; // active status flag
  activeStatus?: 'active' | 'away' | 'offline'; // optional status text/mode
}

export interface Comment {
  id: string;
  postId: string;
  user: User;
  content: string;
  createdAt: string;
  likesCount: number;
  hasLiked?: boolean;
}

export interface Post {
  id: string;
  user: User;
  content: string;
  image?: string;
  createdAt: string;
  likesCount: number;
  repostsCount: number;
  repliesCount: number;
  isLiked?: boolean;
  isReposted?: boolean;
  isBookmarked?: boolean;
  tags: string[];
  comments: Comment[];
  originalAuthor?: User; // if it's a repost, keep track of who did it or original
  timestamp?: number; // epoch timestamp for sorting and decay calculations
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
  isRead: boolean;
  image?: string;
}

export interface Chat {
  id: string;
  user: User;
  messages: Message[];
  unreadCount: number;
}

export interface Notification {
  id: string;
  type: 'like' | 'repost' | 'reply' | 'follow' | 'mention';
  fromUser: User;
  targetPostId?: string;
  targetPostContent?: string;
  targetCommentContent?: string;
  createdAt: string;
  isRead: boolean;
}

export type ActiveTab = 'home' | 'explore' | 'notifications' | 'messages' | 'bookmarks' | 'profile';
