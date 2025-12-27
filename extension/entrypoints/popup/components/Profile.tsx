import React from 'react';
import { User, Mail, Calendar, ArrowLeft, LogOut } from 'lucide-react';
import { apiClient } from '../utils/api';

interface UserProfile {
  _id: string;
  name: string;
  email: string;
  createdAt?: string;
  updatedAt?: string;
}

interface ProfileProps {
  user: UserProfile | null;
  onNavigateToChat: () => void;
  onLogout: () => void;
}

const Profile: React.FC<ProfileProps> = ({ user, onNavigateToChat, onLogout }) => {
  const handleLogout = async () => {
    try {
      await apiClient('POST', '/api/user/logout');
      localStorage.removeItem('token');
      onLogout();
    } catch (error) {
      console.error('Logout failed:', error);
      localStorage.removeItem('token');
      onLogout();
    }
  };

  if (!user) {
    return (
      <div className="w-100 p-6">
        <p>Loading profile...</p>
      </div>
    );
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="w-100 bg-white">
      <div className="border-b border-gray-200 p-4 pb-0 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-black">Profile</h1>
        <button
          onClick={onNavigateToChat}
          className="px-3 py-0.5 border border-gray-300 rounded text-sm hover:bg-gray-50 flex items-center gap-1"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
      </div>

      <div className="px-6 py-3 space-y-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-black flex items-center justify-center">
            <User className="h-8 w-8 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-black">{user.name}</h2>
            <p className="text-sm text-gray-600">{user.email}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="border border-gray-200 rounded p-4">
            <div className="flex items-center gap-3 mb-3">
              <User className="h-5 w-5 text-gray-600" />
              <h3 className="font-medium text-black">Name</h3>
            </div>
            <p className="text-gray-700">{user.name}</p>
          </div>

          <div className="border border-gray-200 rounded p-4">
            <div className="flex items-center gap-3 mb-3">
              <Mail className="h-5 w-5 text-gray-600" />
              <h3 className="font-medium text-black">Email</h3>
            </div>
            <p className="text-gray-700">{user.email}</p>
          </div>

          <div className="border border-gray-200 rounded p-4">
            <div className="flex items-center gap-3 mb-3">
              <Calendar className="h-5 w-5 text-gray-600" />
              <h3 className="font-medium text-black">Member Since</h3>
            </div>
            <p className="text-gray-700">{formatDate(user.createdAt)}</p>
          </div>

          {user._id && (
            <div className="border border-gray-200 rounded p-4">
              <div className="flex items-center gap-3 mb-3">
                <h3 className="font-medium text-black">User ID</h3>
              </div>
              <p className="text-xs text-gray-500 break-all">{user._id}</p>
            </div>
          )}
        </div>

        <button
          onClick={handleLogout}
          className="w-full py-2.5 bg-red-600 text-white rounded hover:bg-red-700 flex items-center justify-center gap-2"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Profile;

