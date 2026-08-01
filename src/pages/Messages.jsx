import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MessageSquare, ArrowRight, ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useStore } from '../store/useStore';
import './Messages.css';

const Messages = () => {
  const { userSession } = useStore();
  const navigate = useNavigate();
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userSession) {
      navigate('/');
      return;
    }

    const fetchChats = async () => {
      const { data, error } = await supabase
        .from('chats')
        .select(`
          id,
          created_at,
          listing_id,
          buyer_id,
          seller_id,
          listings ( title, image_url ),
          buyer:profiles!chats_buyer_id_fkey ( full_name, avatar_url ),
          seller:profiles!chats_seller_id_fkey ( full_name, avatar_url )
        `)
        .or(`buyer_id.eq.${userSession.user.id},seller_id.eq.${userSession.user.id}`)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching chats:', error.message);
      } else {
        setChats(data || []);
      }
      setLoading(false);
    };

    fetchChats();
  }, [userSession, navigate]);

  if (loading) {
    return <div className="container page-container"><p>Loading chats...</p></div>;
  }

  return (
    <div className="container page-container animate-fade-in">
      <div className="messages-header">
        <Link to="/" className="back-link">
          <ArrowLeft size={18} /> Back to Feed
        </Link>
        <h1>Messages Inbox</h1>
      </div>

      <div className="chats-list">
        {chats.length === 0 ? (
          <div className="empty-state">
            <MessageSquare size={48} className="text-secondary" />
            <h3>No messages yet</h3>
            <p className="subtitle">When you chat with a buyer or seller, it will appear here.</p>
          </div>
        ) : (
          chats.map(chat => {
            // Determine if the current user is the buyer or the seller in this chat
            const isBuyer = chat.buyer_id === userSession.user.id;
            const otherUser = isBuyer ? chat.seller : chat.buyer;
            
            return (
              <Link to={`/messages/${chat.id}`} key={chat.id} className="chat-card card text-decoration-none">
                <img 
                  src={otherUser.avatar_url || `https://ui-avatars.com/api/?name=${otherUser.full_name}&background=random`} 
                  alt={otherUser.full_name} 
                  className="chat-avatar" 
                />
                
                <div className="chat-info">
                  <div className="chat-info-header">
                    <h3 className="chat-name">{otherUser.full_name}</h3>
                    <span className="chat-date">
                      {new Date(chat.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="chat-listing-title text-accent">
                    {isBuyer ? 'Buying: ' : 'Selling: '} {chat.listings?.title}
                  </p>
                </div>
                
                <ArrowRight size={20} className="text-secondary ml-auto" />
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Messages;
