import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Filter } from 'lucide-react';
import { useStore } from '../store/useStore';
import ListingCard from '../components/ListingCard';
import './Home.css';

const Home = () => {
  const [filter, setFilter] = useState('all'); // 'all', 'sell', 'rent'
  const { userLocation, searchQuery, listings, fetchListings, isLoadingListings } = useStore();

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  // Filter listings based on location, type, and search query
  const filteredListings = listings.filter(listing => {
    const matchesLocation = listing.college === userLocation.college;
    const matchesType = filter === 'all' ? true : listing.type === filter;
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = searchQuery === '' || 
      listing.title.toLowerCase().includes(searchLower) || 
      listing.description.toLowerCase().includes(searchLower) ||
      listing.category.toLowerCase().includes(searchLower);

    return matchesLocation && matchesType && matchesSearch;
  });

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="container page-container animate-fade-in">
      <div className="feed-header">
        <div>
          <h1 className="feed-title">Campus Feed</h1>
          <p className="subtitle">Showing items in <strong>{userLocation.college}</strong></p>
        </div>
        
        <div className="feed-filters">
          <button className="icon-btn">
            <Filter size={18} />
          </button>
          <div className="filter-pills">
            <button 
              className={`pill ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All
            </button>
            <button 
              className={`pill ${filter === 'sell' ? 'active' : ''}`}
              onClick={() => setFilter('sell')}
            >
              For Sale
            </button>
            <button 
              className={`pill ${filter === 'rent' ? 'active' : ''}`}
              onClick={() => setFilter('rent')}
            >
              For Rent
            </button>
          </div>
        </div>
      </div>

      {isLoadingListings ? (
        <div className="listings-grid">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="skeleton-card card">
              <div className="skeleton-img"></div>
              <div className="skeleton-text title"></div>
              <div className="skeleton-text price"></div>
            </div>
          ))}
        </div>
      ) : filteredListings.length > 0 ? (
        <motion.div 
          className="listings-grid"
          variants={containerVariants}
          initial="hidden"
          animate="show"
        >
          {filteredListings.map(item => (
            <motion.div key={item.id} variants={itemVariants}>
              <ListingCard item={item} />
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="empty-state"
        >
          <h3>No items found</h3>
          <p className="subtitle">
            {searchQuery 
              ? `No results for "${searchQuery}" in ${userLocation.college}` 
              : `Be the first to list an item in ${userLocation.college}!`}
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default Home;
