export interface User {
  id: string;
  name: string;
  username: string;
  avatar: string;
  isVerified: boolean;
  isActive?: string | boolean;
  bio?: string;
  location?: string;
  website?: string;
  banner?: string;
  joinedDate?: string;
  followingCount: number;
  followersCount: number;
  language?: string;
  country?: string;
}

export interface Story {
  id: string;
  user: User;
  image?: string;
  video?: string;
  caption?: string;
  createdAt: string;
  trimStart?: number;
  trimEnd?: number;
  music?: string;
  comments?: Comment[];
}

export interface Comment {
  id: string;
  postId: string;
  user: User;
  content: string;
  image?: string;
  createdAt: string;
  likesCount: number;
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
  isLiked?: boolean;
  isReposted?: boolean;
  isBookmarked?: boolean;
  isBoosted?: boolean;
  isOnline?: boolean;
  broadcastInfo?: string;
  image?: string;
  video?: string;
  music?: string;
  musicSync?: number;
  originalAuthor?: User;
  createdAt: string;
  bookmarkTags?: string[];
}

export interface Notification {
  id: string;
  fromUser: User;
  type: 'like' | 'repost' | 'comment' | 'follow' | 'reply' | 'mention';
  post?: Post;
  targetPostId?: string;
  targetPostContent?: string;
  targetCommentContent?: string;
  createdAt: string;
  isRead: boolean;
}

export interface Interaction {
  id: string;
  type: 'like' | 'repost';
  post: Post;
  createdAt: number;
}

export interface Chat {
  id: string;
  user: User;
  messages: Message[];
  unreadCount: number;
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

export type ActiveTab = 'home' | 'explore' | 'notifications' | 'messages' | 'profile' | 'bookmarks' | 'activity' | 'watch' | 'analytics';
