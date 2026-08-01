import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useStore } from '../store/useStore';
import './ChatWindow.css';

const ChatWindow = () => {
  const { chatId } = useParams();
  const { userSession } = useStore();
  const navigate = useNavigate();
  
  const [chatDetails, setChatDetails] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (!userSession) {
      navigate('/');
      return;
    }

    const fetchChatAndMessages = async () => {
      // Fetch chat metadata
      const { data: chatData, error: chatError } = await supabase
        .from('chats')
        .select(`
          id, listing_id, buyer_id, seller_id,
          listings ( title ),
          buyer:profiles!chats_buyer_id_fkey ( full_name, avatar_url ),
          seller:profiles!chats_seller_id_fkey ( full_name, avatar_url )
        `)
        .eq('id', chatId)
        .single();

      if (chatError || !chatData) {
        console.error('Error fetching chat:', chatError);
        navigate('/messages');
        return;
      }
      
      setChatDetails(chatData);

      // Fetch existing messages
      const { data: msgsData, error: msgsError } = await supabase
        .from('messages')
        .select('*')
        .eq('chat_id', chatId)
        .order('created_at', { ascending: true });

      if (!msgsError) {
        setMessages(msgsData || []);
      }
      
      setLoading(false);
      setTimeout(scrollToBottom, 100);
    };

    fetchChatAndMessages();

    // Subscribe to real-time new messages
    const channel = supabase
      .channel(`public:messages:chat_id=eq.${chatId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `chat_id=eq.${chatId}`
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new]);
          setTimeout(scrollToBottom, 100);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [chatId, userSession, navigate]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const msgText = newMessage.trim();
    setNewMessage(''); // optimistic clear

    const { error } = await supabase
      .from('messages')
      .insert([{
        chat_id: chatId,
        sender_id: userSession.user.id,
        text: msgText
      }]);

    if (error) {
      console.error('Error sending message:', error);
      // Ideally show a toast error here and restore newMessage text
    }
  };

  if (loading || !chatDetails) {
    return <div className="container page-container"><p>Loading chat...</p></div>;
  }

  const isBuyer = chatDetails.buyer_id === userSession.user.id;
  const otherUser = isBuyer ? chatDetails.seller : chatDetails.buyer;

  return (
    <div className="chat-window-container">
      {/* Header */}
      <div className="chat-header glass">
        <Link to="/messages" className="icon-btn">
          <ArrowLeft size={20} />
        </Link>
        <img 
          src={otherUser.avatar_url || `https://ui-avatars.com/api/?name=${otherUser.full_name}&background=random`} 
          alt={otherUser.full_name} 
          className="chat-header-avatar" 
        />
        <div className="chat-header-info">
          <h3>{otherUser.full_name}</h3>
          <p className="subtitle">Re: {chatDetails.listings?.title}</p>
        </div>
      </div>

      {/* Messages Area */}
      <div className="chat-messages-area">
        {messages.length === 0 ? (
          <div className="empty-chat-notice">
            <p>This is the start of your conversation with {otherUser.full_name}.</p>
            <p className="subtitle" style={{fontSize: '0.8rem'}}>Keep negotiations respectful and safe!</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.sender_id === userSession.user.id;
            return (
              <div key={msg.id} className={`message-bubble-wrapper ${isMe ? 'me' : 'them'}`}>
                <div className={`message-bubble ${isMe ? 'message-me' : 'message-them'}`}>
                  {msg.text}
                </div>
                <span className="message-time">
                  {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form className="chat-input-area glass" onSubmit={handleSendMessage}>
        <input 
          type="text" 
          className="chat-input" 
          placeholder="Type a message..." 
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
        />
        <button type="submit" className="chat-send-btn" disabled={!newMessage.trim()}>
          <Send size={18} />
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;
