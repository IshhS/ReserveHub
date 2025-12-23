"use client";

import React, { useState, useEffect } from 'react';

interface CommunityActivity {
  _id: string;
  type: 'comment' | 'report' | 'message';
  content: string;
  user: string;
  target?: string; // e.g., listing ID, user ID
  status: 'pending' | 'reviewed' | 'action_taken';
  createdAt: string;
}

export default function CommunityCheck() {
  const [activities, setActivities] = useState<CommunityActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCommunityActivities = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/community/recent-activity');
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setActivities(data.activities);
    } catch (err: any) {
      console.error("Failed to fetch community activities:", err);
      setError(err.message || "Failed to load community activities.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCommunityActivities();
  }, []);

  const handleReviewActivity = async (activityId: string) => {
    // Placeholder for actual review/action logic
    alert(`Reviewing activity: ${activityId}`);
    // In a real app, you'd send an API call to update the activity status
    // await fetch('/api/admin/community/update-activity', { method: 'POST', body: JSON.stringify({ activityId, status: 'reviewed' }) });
    fetchCommunityActivities(); // Refresh list
  };

  if (loading) return <div className="text-white text-center py-8">Loading community activities...</div>;
  if (error) return <div className="text-red-400 text-center py-8">{error}</div>;
  if (activities.length === 0) return <div className="text-white text-center py-8">No recent community activities to review.</div>;

  return (
    <div className="relative z-10 w-full max-w-6xl mx-auto mt-10 mb-10 p-8 glassmorphism rounded-xl">
      <h2 className="text-4xl font-bold text-white text-center mb-8 drop-shadow-lg">Community Check & Moderation</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white/10 rounded-lg overflow-hidden">
          <thead>
            <tr className="bg-white/20 text-left text-white">
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Content</th>
              <th className="py-3 px-4">User</th>
              <th className="py-3 px-4">Target</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {activities.map((activity) => (
              <tr key={activity._id} className="border-t border-white/10 hover:bg-white/5">
                <td className="py-3 px-4 text-white">{activity.type.charAt(0).toUpperCase() + activity.type.slice(1)}</td>
                <td className="py-3 px-4 text-white text-sm max-w-xs overflow-hidden text-ellipsis whitespace-nowrap">{activity.content}</td>
                <td className="py-3 px-4 text-white">{activity.user}</td>
                <td className="py-3 px-4 text-white">{activity.target || 'N/A'}</td>
                <td className="py-3 px-4 text-white">{activity.status.replace('_', ' ').split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}</td>
                <td className="py-3 px-4 text-white">{new Date(activity.createdAt).toLocaleDateString()}</td>
                <td className="py-3 px-4">
                  {activity.status === 'pending' && (
                    <button
                      onClick={() => handleReviewActivity(activity._id)}
                      className="bg-blue-500 hover:bg-blue-600 text-white text-xs px-3 py-1 rounded"
                    >
                      Review
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}