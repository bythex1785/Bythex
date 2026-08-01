export interface User {
  id: string;
  name: string;
  username: string;
  avatar: string;
  isVerified: boolean;
}

export interface Comment {
  id: string;
  user: User;
  content: string;
  createdAt: string;
}

export interface Post {
  id: string;
  user: User;
  content: string;
  likesCount: number;
  repostsCount: number;
  repliesCount: number;
  timestamp: number;
  tags: string[];
  comments: Comment[];
  isLiked: boolean;
  isReposted: boolean;
  isBookmarked: boolean;
  isOnline: boolean;
  broadcastInfo?: string;
  image?: string;
  originalAuthor?: User;
  createdAt: string;
}

export interface Notification {
  id: string;
  user: User;
  type: 'like' | 'repost' | 'comment' | 'follow';
  post?: Post;
}

export interface Chat {
  id: string;
  participants: User[];
  lastMessage: Message;
}

export interface Message {
  id: string;
  sender: User;
  content: string;
  timestamp: number;
}

export type ActiveTab = 'home' | 'explore' | 'notifications' | 'messages' | 'profile';
