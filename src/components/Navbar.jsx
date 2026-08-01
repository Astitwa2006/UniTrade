import React from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, User, PlusCircle, Bell, MessageSquare } from 'lucide-react';
import { useStore } from '../store/useStore';
import LocationModal from './LocationModal';
import CreateListingModal from './CreateListingModal';
import './Navbar.css';

const Navbar = () => {
  const { 
    userSession,
    userLocation, 
    searchQuery, 
    setSearchQuery,
    isLocationModalOpen,
    setLocationModalOpen,
    isCreateModalOpen,
    setCreateModalOpen,
    setAuthModalOpen
  } = useStore();

  const handleSellClick = () => {
    if (!userSession) {
      setAuthModalOpen(true);
    } else {
      setCreateModalOpen(true);
    }
  };

  return (
    <>
      <nav className="navbar glass animate-fade-in">
        <div className="container navbar-container">
          {/* Logo */}
          <Link to="/" className="navbar-logo">
            <span className="text-gradient">UniTrade</span>
          </Link>

          {/* Search Bar */}
          <div className="navbar-search">
            <Search className="search-icon" size={18} />
            <input 
              type="text" 
              placeholder="Search calculators, books, lab coats..." 
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Location & College Tag */}
          <button 
            className="navbar-location"
            onClick={() => setLocationModalOpen(true)}
          >
            <MapPin size={18} className="text-accent" />
            <div className="location-text">
              <span className="city-text">{userLocation.city}</span>
              <span className="college-tag badge">{userLocation.college}</span>
            </div>
          </button>

          {/* Actions */}
          <div className="navbar-actions">
            {userSession && (
              <Link to="/messages" className="icon-btn">
                <MessageSquare size={20} />
              </Link>
            )}
            
            <button className="icon-btn">
              <Bell size={20} />
            </button>
            
            {userSession ? (
              <Link to="/profile" className="icon-btn">
                <User size={20} />
              </Link>
            ) : (
              <button className="btn btn-secondary" onClick={() => setAuthModalOpen(true)}>
                Sign In
              </button>
            )}

            <button 
              className="btn btn-primary"
              onClick={handleSellClick}
            >
              <PlusCircle size={18} />
              Sell / Rent
            </button>
          </div>
        </div>
      </nav>

      {isLocationModalOpen && <LocationModal />}
      {isCreateModalOpen && <CreateListingModal />}
    </>
  );
};

export default Navbar;
