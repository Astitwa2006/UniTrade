import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapPin, IndianRupee, MessageCircle, Phone, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useStore } from '../store/useStore';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';
import './ItemDetail.css';

const ItemDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { listings, userSession, setAuthModalOpen } = useStore();
  const item = listings.find(l => l.id === id);

  if (!item) {
    return (
      <div className="container page-container empty-state">
        <h2>Item not found</h2>
        <Link to="/" className="btn btn-primary" style={{marginTop: '1rem'}}>Back to Home</Link>
      </div>
    );
  }

  const handleChatClick = async () => {
    if (!userSession) {
      setAuthModalOpen(true);
      return;
    }

    if (userSession.user.id === item.seller_id) {
      toast.error("You can't chat with yourself!");
      return;
    }

    const toastId = toast.loading('Opening chat...');

    try {
      // Check if chat already exists
      const { data: existingChat, error: fetchError } = await supabase
        .from('chats')
        .select('id')
        .eq('listing_id', item.id)
        .eq('buyer_id', userSession.user.id)
        .eq('seller_id', item.seller_id)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (existingChat) {
        toast.dismiss(toastId);
        navigate(`/messages/${existingChat.id}`);
      } else {
        // Create new chat
        const { data: newChat, error: insertError } = await supabase
          .from('chats')
          .insert([{
            listing_id: item.id,
            buyer_id: userSession.user.id,
            seller_id: item.seller_id
          }])
          .select('id')
          .single();

        if (insertError) throw insertError;

        toast.dismiss(toastId);
        navigate(`/messages/${newChat.id}`);
      }
    } catch (error) {
      toast.error('Failed to open chat.', { id: toastId });
      console.error(error);
    }
  };

  // Mock privacy settings check
  const canCall = item.seller.rating >= 4.5; // Just a mock condition

  return (
    <div className="container page-container animate-fade-in">
      <Link to="/" className="back-link">
        <ArrowLeft size={18} /> Back to Feed
      </Link>

      <div className="item-detail-layout">
        {/* Left Column: Image & Details */}
        <div className="item-main-content">
          <div className="item-image-container">
            <img src={item.image_url} alt={item.title} className="item-full-image" />
            <div className="card-badges" style={{top: '1.5rem', right: '1.5rem'}}>
              {item.type === 'sell' && <span className="badge badge-sell">For Sale</span>}
              {item.type === 'rent' && <span className="badge badge-rent">For Rent</span>}
            </div>
          </div>

          <div className="item-info-section card">
            <h2>Description</h2>
            <p className="item-description">{item.description}</p>
            
            <div className="item-meta-grid">
              <div className="meta-box">
                <span className="subtitle">Category</span>
                <p style={{textTransform: 'capitalize'}}>{item.category}</p>
              </div>
              <div className="meta-box">
                <span className="subtitle">Condition</span>
                <p>Used - Good</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Pricing & Seller Info */}
        <div className="item-sidebar">
          <div className="card pricing-card">
            <h1 className="item-title">{item.title}</h1>
            
            <div className="price-display">
              <IndianRupee size={28} />
              <span className="price-amount">{item.price}</span>
              {item.type === 'rent' && <span className="rent-period-large">/ day</span>}
            </div>

            <div className="location-info">
              <MapPin size={18} className="text-secondary" />
              <div>
                <p className="college-name">{item.college}</p>
                <p className="subtitle">{item.city}</p>
              </div>
            </div>
          </div>

          <div className="card seller-card">
            <h3>Seller Information</h3>
            <div className="seller-profile">
              <img src={item.seller.avatar_url || `https://ui-avatars.com/api/?name=${item.seller.full_name}&background=random`} alt={item.seller.full_name} className="seller-avatar" />
              <div className="seller-details">
                <p className="seller-name">{item.seller.full_name}</p>
                <p className="seller-rating">⭐ New Seller</p>
              </div>
            </div>

            <div className="trust-badge">
              <ShieldCheck size={16} className="text-accent" />
              <span>Verified College Student</span>
            </div>

            <div className="communication-actions">
              <button className="btn btn-primary full-width" onClick={handleChatClick}>
                <MessageCircle size={18} /> Chat with Seller
              </button>
              
              {canCall ? (
                <button className="btn btn-secondary full-width">
                  <Phone size={18} /> Request Call
                </button>
              ) : (
                <p className="privacy-notice text-secondary text-center" style={{fontSize: '0.8rem', marginTop: '0.5rem'}}>
                  The seller has disabled calls for privacy.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItemDetail;
