import React, { useState } from 'react';
import { X, User, Mail, Calendar, Edit, Save } from 'lucide-react';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: {
    name: string;
    email: string;
    joinDate: string;
    avatar?: string;
    preferences?: {
      favoriteGenres: string[];
      watchHistory: any[];
      downloads: any[];
      reminders: any[];
    };
    subscription?: {
      plan: string;
      expiresAt: string;
      features: string[];
    };
  };
  onUpdateProfile: (updates: Partial<typeof user>) => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose, user, onUpdateProfile }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState(user);

  const handleSave = () => {
    onUpdateProfile(editedUser);
    setIsEditing(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="glass-effect rounded-2xl p-8 w-full max-w-md relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <X size={24} />
        </button>

        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-orange-500 rounded-full mx-auto mb-4 flex items-center justify-center">
            <User className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold gradient-text mb-2">Your Profile</h2>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Full Name</label>
            {isEditing ? (
              <input
                type="text"
                value={editedUser.name}
                onChange={(e) => setEditedUser({ ...editedUser, name: e.target.value })}
                className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            ) : (
              <div className="flex items-center space-x-3 p-3 bg-gray-800 rounded-lg">
                <User className="w-5 h-5 text-gray-400" />
                <span className="text-white">{user.name}</span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
            <div className="flex items-center space-x-3 p-3 bg-gray-800 rounded-lg">
              <Mail className="w-5 h-5 text-gray-400" />
              <span className="text-white">{user.email}</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Member Since</label>
            <div className="flex items-center space-x-3 p-3 bg-gray-800 rounded-lg">
              <Calendar className="w-5 h-5 text-gray-400" />
              <span className="text-white">{user.joinDate}</span>
            </div>
          </div>

          {user.subscription && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Subscription</label>
              <div className="p-3 bg-gray-800 rounded-lg">
                <div className="text-white font-semibold">{user.subscription.plan} Plan</div>
                <div className="text-sm text-gray-400">Expires: {user.subscription.expiresAt}</div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {user.subscription.features.map((feature, index) => (
                    <span key={index} className="px-2 py-1 bg-red-600 text-xs rounded-full">
                      {feature}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {user.preferences && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Favorite Genres</label>
              <div className="flex flex-wrap gap-2">
                {user.preferences.favoriteGenres.map((genre, index) => (
                  <span key={index} className="px-3 py-1 bg-gray-700 text-sm rounded-full text-white">
                    {genre}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex space-x-3">
            {isEditing ? (
              <>
                <button onClick={handleSave} className="btn-primary flex-1 flex items-center justify-center">
                  <Save className="mr-2 w-4 h-4" />
                  Save Changes
                </button>
                <button
                  onClick={() => {
                    setEditedUser(user);
                    setIsEditing(false);
                  }}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="btn-primary w-full flex items-center justify-center"
              >
                <Edit className="mr-2 w-4 h-4" />
                Edit Profile
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;
