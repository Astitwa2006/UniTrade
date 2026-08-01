import React, { useState } from 'react';
import { User, Settings, Shield, Bell, LogOut, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useStore } from '../store/useStore';
import toast from 'react-hot-toast';
import './Profile.css';

const Profile = () => {
  const { userSession, userLocation } = useStore();
  const navigate = useNavigate();
  const [allowCalls, setAllowCalls] = useState(false);
  const [showCollegeTag, setShowCollegeTag] = useState(true);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success('Signed out successfully');
    navigate('/');
  };

  return (
    <div className="container page-container animate-fade-in">
      <div className="profile-layout">
        
        {/* Sidebar Menu */}
        <div className="profile-sidebar">
          <div className="profile-user-summary">
            <div className="avatar-large">
              <User size={32} />
            </div>
            <div>
              <h3>{userSession?.user?.user_metadata?.full_name || 'Student'}</h3>
              <p className="subtitle">{userLocation.college}</p>
            </div>
          </div>
          
          <nav className="profile-nav">
            <button className="nav-item active">
              <Settings size={18} /> Account Settings <ChevronRight size={16} className="ml-auto" />
            </button>
            <button className="nav-item">
              <Shield size={18} /> Privacy & Security <ChevronRight size={16} className="ml-auto" />
            </button>
            <button className="nav-item">
              <Bell size={18} /> Notifications <ChevronRight size={16} className="ml-auto" />
            </button>
            <button className="nav-item text-danger" onClick={handleSignOut}>
              <LogOut size={18} /> Sign Out
            </button>
          </nav>
        </div>

        {/* Main Content Area */}
        <div className="profile-content">
          <div className="card">
            <h2 className="section-title">Privacy Settings</h2>
            <p className="subtitle mb-2">Control how other students can contact you and see your listings.</p>

            <div className="settings-list">
              
              <div className="setting-item">
                <div className="setting-info">
                  <h4>Allow Voice Calls</h4>
                  <p>When enabled, buyers can request a phone call. If disabled, they can only chat.</p>
                </div>
                <label className="toggle-switch">
                  <input 
                    type="checkbox" 
                    checked={allowCalls} 
                    onChange={() => setAllowCalls(!allowCalls)} 
                  />
                  <span className="slider round"></span>
                </label>
              </div>

              <div className="setting-item">
                <div className="setting-info">
                  <h4>Show College Tag</h4>
                  <p>Display your college tag next to your name on listings.</p>
                </div>
                <label className="toggle-switch">
                  <input 
                    type="checkbox" 
                    checked={showCollegeTag} 
                    onChange={() => setShowCollegeTag(!showCollegeTag)} 
                  />
                  <span className="slider round"></span>
                </label>
              </div>

            </div>
          </div>
          
          <div className="card mt-2">
            <h2 className="section-title">My Listings</h2>
            <div className="empty-state-small">
              <p className="subtitle">You haven't posted any items yet.</p>
              <button className="btn btn-primary mt-1">Post your first item</button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Profile;
