/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, Post, Chat, Notification } from '../types';

// Let's create beautiful preseeded users
export const MOCK_USERS: Record<string, User> = {
  sami: {
    id: 'user_sami',
    username: 'sami',
    name: 'Sami Ngothi',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
    banner: 'https://images.unsplash.com/photo-1579202673506-ca3ce28943ef?auto=format&fit=crop&w=800&q=80',
    bio: 'Product Designer & Creative Architect. Building the next generation of social aesthetics on bythex. Let\'s reshape digital spaces together.',
    website: 'bythex.com/sami',
    location: 'London, UK',
    followersCount: 1420,
    followingCount: 482,
    isVerified: true,
    joinedDate: 'May 2026',
    isActive: true,
    activeStatus: 'active'
  },
  amelia_codes: {
    id: 'user_amelia',
    username: 'amelia_codes',
    name: 'Amelia Chen',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    banner: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    bio: 'Senior Design Engineer at @ByTheX. obsessive over layout transitions, CSS, and typography pairing. Crafting digital delight.',
    website: 'amelia.design',
    location: 'San Francisco, CA',
    followersCount: 8940,
    followingCount: 312,
    isVerified: true,
    joinedDate: 'January 2026',
    isActive: true,
    activeStatus: 'active'
  },
  ethan_flux: {
    id: 'user_ethan',
    username: 'ethan_flux',
    name: 'Ethan Vance',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    banner: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=800&q=80',
    bio: 'Generative Artist & WebGL developer. Exploring the boundaries of black, white, and geometric symmetry. Let code become art.',
    website: 'ethanvance.art',
    location: 'Berlin, Germany',
    followersCount: 3220,
    followingCount: 512,
    isVerified: false,
    joinedDate: 'March 2026',
    isActive: false,
    activeStatus: 'away'
  },
  bythex_concierge: {
    id: 'user_bythex',
    username: 'bythex',
    name: 'bythex official',
    avatar: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=150&q=80',
    banner: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=800&q=80',
    bio: 'The heartbeat of bythex. Minimalist design, pure typography, real-time creative interactions. Ask me anything by mentioning @bythex!',
    website: 'bythex.social',
    location: 'Decentralized',
    followersCount: 94810,
    followingCount: 1,
    isVerified: true,
    joinedDate: 'December 2025',
    isActive: true,
    activeStatus: 'active'
  }
};

export const INITIAL_POSTS: Post[] = [
  {
    id: 'post_1',
    user: MOCK_USERS.bythex_concierge,
    content: `Welcome to bythex — an oasis of intentional, high-fidelity social connection.

We believed the world didn't need another cluttered stream of algorithms. Instead, we built a canvas for creative thinkers, designers, and systems architects to interact directly.

• No noisy, manipulative alerts
• Pure typography, high-contrast layouts
• Focus-centric space

Tap the explore view to search custom tags or direct-message any of our contributors on the sidebar to test our interactive conversational loops!`,
    createdAt: '2 hours ago',
    likesCount: 382,
    repostsCount: 94,
    repliesCount: 3,
    isLiked: false,
    isReposted: false,
    isBookmarked: false,
    tags: ['design', 'bythex', 'minimalism'],
    comments: [
      {
        id: 'c1',
        postId: 'post_1',
        user: MOCK_USERS.amelia_codes,
        content: 'This has been a labor of love! Absolutely thrilled with how the font contrast turned out under dynamic screens.',
        createdAt: '1 hour ago',
        likesCount: 42
      },
      {
        id: 'c2',
        postId: 'post_1',
        user: MOCK_USERS.ethan_flux,
        content: 'The motion physics feel so responsive. Clean. Beautiful work.',
        createdAt: '45 mins ago',
        likesCount: 18
      }
    ],
    timestamp: Date.now() - 2 * 60 * 60 * 1000
  },
  {
    id: 'post_2',
    user: MOCK_USERS.amelia_codes,
    content: `Spent all morning crafting fluid micro-interactions for the side routing channels. Is there anything more satisfying than an elegant layout adjustment that guides your attention perfectly without shouting at you? 

Here's an abstract illustration of my brain structure right now. Grid systems are a way of life!`,
    image: 'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=800&q=80',
    createdAt: '4 hours ago',
    likesCount: 189,
    repostsCount: 32,
    repliesCount: 2,
    isLiked: false,
    isReposted: false,
    isBookmarked: false,
    tags: ['design', 'ui', 'creative'],
    comments: [
      {
        id: 'c3',
        postId: 'post_2',
        user: MOCK_USERS.ethan_flux,
        content: 'Absolute gold. Love the monochrome grid vibe.',
        createdAt: '3 hours ago',
        likesCount: 24
      }
    ],
    timestamp: Date.now() - 4 * 60 * 60 * 1000
  },
  {
    id: 'post_3',
    user: MOCK_USERS.ethan_flux,
    content: `New generative series complete: "Geometric Reverberation". Every frame is rendered in real-time using fractal loops that morph as you adjust your focal speed. 

How do we feel about black & white landscapes in the age of hypersaturated media? I feel like the lack of color exposes the soul of the shape.`,
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    createdAt: '1 day ago',
    likesCount: 412,
    repostsCount: 105,
    repliesCount: 4,
    isLiked: false,
    isReposted: false,
    isBookmarked: false,
    tags: ['generative', 'art', 'minimalism'],
    comments: [],
    timestamp: Date.now() - 24 * 60 * 60 * 1000
  }
];

export const INITIAL_CHATS: Chat[] = [
  {
    id: 'chat_amelia',
    user: MOCK_USERS.amelia_codes,
    unreadCount: 1,
    messages: [
      {
        id: 'm1',
        senderId: 'user_amelia',
        receiverId: 'user_sami',
        content: 'Hey Sami! I checked out your recent design draft for the bythex layout structure. Loved the extra negative space around the sidebar navigation. Are you thinking we should go with Inter for all display headers, or stick to Space Grotesk?',
        createdAt: '10:45 AM',
        isRead: false
      }
    ]
  },
  {
    id: 'chat_ethan',
    user: MOCK_USERS.ethan_flux,
    unreadCount: 0,
    messages: [
      {
        id: 'm2',
        senderId: 'user_sami',
        receiverId: 'user_ethan',
        content: 'Hey Ethan, fantastic generative work on the newsletter graphic! What library are you using for the noise layers?',
        createdAt: 'Yesterday',
        isRead: true
      },
      {
        id: 'm3',
        senderId: 'user_ethan',
        receiverId: 'user_sami',
        content: 'Thanks Sami! It is completely custom Canvas 2D math actually, combined with a simplex noise shader. Highly recommend doing custom math over heavy bundles if you want high speed!',
        createdAt: 'Yesterday',
        isRead: true
      }
    ]
  },
  {
    id: 'chat_bythex',
    user: MOCK_USERS.bythex_concierge,
    unreadCount: 0,
    messages: [
      {
        id: 'm4',
        senderId: 'user_bythex',
        receiverId: 'user_sami',
        content: 'Welcome, Sami Ngothi! As an initial member, you hold the key to the aesthetic direction of bythex. Ask me any questions, create some elegant posts, and watch the feed come to life.',
        createdAt: '2 days ago',
        isRead: true
      }
    ]
  }
];

export const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: 'n_1',
    type: 'follow',
    fromUser: MOCK_USERS.amelia_codes,
    createdAt: '1 hour ago',
    isRead: false
  },
  {
    id: 'n_2',
    type: 'like',
    fromUser: MOCK_USERS.ethan_flux,
    targetPostId: 'post_1',
    targetPostContent: 'Welcome to bythex — an oasis of intentional, high-fidelity social connection...',
    createdAt: '3 hours ago',
    isRead: true
  }
];

// Custom Automated bot responses mapping to simulate real live media dynamics!
export const AUTO_REPLIES: Record<string, string[]> = {
  amelia_codes: [
    "That is highly insightful! I'm completely aligned on keeping the padding consistent here.",
    "Ooh, really clean! We should definitely showcase this on the curated homepage.",
    "I'll code a clean proof of concept for this tonight in our workspace!",
    "Love this direction. Small, intentional updates make all the difference."
  ],
  ethan_flux: [
    "Visual perfection. The symmetry here is so soothing.",
    "Fascinating perspective! Contrast defines how we explore shapes.",
    "Stunning lines. Reminds me of classic Brutalist posters from the grid-design era.",
    "Let's collaborate on a generative system inspired by this soon!"
  ],
  bythex: [
    "Thank you for sharing your thoughts! This exactly represents the spirit of #bythex.",
    "Amazing! This post has been registered as high-quality community inspiration.",
    "Our creators appreciate this high-level design thought.",
    "Keep pushing the boundaries of physical and digital aesthetics!"
  ]
};
