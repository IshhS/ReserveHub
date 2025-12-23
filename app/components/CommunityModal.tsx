"use client";

import React, { useState, useEffect } from 'react';
import { X, MessageCircle, Heart } from 'lucide-react'; // Assuming lucide-react is installed for icons

// Interface for a community post
interface CommunityPost {
  id: string;
  author: string;
  content: string;
  timestamp: string;
  likes: number;
  comments: number;
}

interface CommunityModalProps {
  onClose: () => void;
  username: string; // To show who is currently logged in
}

export default function CommunityModal({ onClose, username }: CommunityModalProps) {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Mock data for community posts
  const mockPosts: CommunityPost[] = [
    {
      id: 'post1',
      author: 'Alice',
      content: 'Just donated a bunch of old clothes to a local NGO! Feeling great about contributing to the community. #Donation #CommunityLove',
      timestamp: '2023-10-26T10:00:00Z',
      likes: 15,
      comments: 3,
    },
    {
      id: 'post2',
      author: 'Bob',
      content: 'Looking for someone to help me recycle some electronic waste. Any recommendations for scrap dealers in the area?',
      timestamp: '2023-10-25T14:30:00Z',
      likes: 8,
      comments: 5,
    },
    {
      id: 'post3',
      author: 'Charlie',
      content: 'Found a great deal on a used bicycle through ReserveHub! Highly recommend checking out the resale section.',
      timestamp: '2023-10-24T09:15:00Z',
      likes: 22,
      comments: 1,
    },
    {
      id: 'post4',
      author: 'Diana',
      content: 'Our business is looking for partners to collect plastic waste for recycling. DM if interested!',
      timestamp: '2023-10-23T18:00:00Z',
      likes: 10,
      comments: 2,
    },
  ];

  useEffect(() => {
    // Simulate fetching data
    setLoading(true);
    setError(null);
    const timer = setTimeout(() => {
      setPosts(mockPosts);
      setLoading(false);
    }, 1000); // Simulate network delay

    return () => clearTimeout(timer);
  }, []);

  const handleAddPost = () => {
    if (newPostContent.trim()) {
      const newPost: CommunityPost = {
        id: `post${posts.length + 1}`,
        author: username, // Use the logged-in username
        content: newPostContent.trim(),
        timestamp: new Date().toISOString(),
        likes: 0,
        comments: 0,
      };
      setPosts([newPost, ...posts]); // Add new post to the top
      setNewPostContent('');
      // In a real app, you'd send this to your backend
    }
  };

  const formatTimestamp = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleString(); // e.g., "10/26/2023, 10:00:00 AM"
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-50" onClick={onClose}>
      <div className="glassmorphism p-8 rounded-xl w-full max-w-2xl h-4/5 flex flex-col text-white relative" onClick={(e) => e.stopPropagation()}>
        <button
          className="absolute top-3 right-3 text-white text-2xl font-bold hover:text-gray-300"
          onClick={onClose}
          aria-label="Close"
        >
          <X size={24} />
        </button>
        <h2 className="text-3xl font-bold mb-6 border-b-2 border-white/40 pb-2 inline-block">
          Community Hub
        </h2>

        {/* New Post Section */}
        <div className="mb-6 p-4 rounded-lg bg-white/10 border border-white/20">
          <h3 className="text-xl font-semibold mb-3">Share Your Thoughts, {username}!</h3>
          <textarea
            className="w-full p-3 rounded-md bg-gray-700 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y min-h-[80px]"
            placeholder="What's on your mind? Share your experiences, ask questions, or offer help!"
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
          ></textarea>
          <button
            className="mt-3 px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-md font-semibold transition-colors"
            onClick={handleAddPost}
            disabled={!newPostContent.trim()}
          >
            Post to Community
          </button>
        </div>

        {/* Community Posts Section */}
        <div className="flex-grow overflow-y-auto pr-2 custom-scrollbar">
          {loading ? (
            <div className="flex justify-center items-center h-full">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : error ? (
            <p className="text-red-400 text-center">{error}</p>
          ) : posts.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No posts yet. Be the first to share!</p>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => (
                <div key={post.id} className="p-4 rounded-lg bg-white/10 border border-white/20">
                  <div className="flex items-center mb-2">
                    <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-sm font-bold mr-3">
                      {post.author.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-lg">{post.author}</p>
                      <p className="text-gray-400 text-xs">{formatTimestamp(post.timestamp)}</p>
                    </div>
                  </div>
                  <p className="text-gray-200 mb-3">{post.content}</p>
                  <div className="flex items-center space-x-4 text-gray-400 text-sm">
                    <span className="flex items-center">
                      <Heart size={16} className="mr-1" /> {post.likes} Likes
                    </span>
                    <span className="flex items-center">
                      <MessageCircle size={16} className="mr-1" /> {post.comments} Comments
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}