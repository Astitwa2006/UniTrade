import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, X, Navigation } from 'lucide-react';
import toast from 'react-hot-toast';
import { useStore } from '../store/useStore';
import './Modal.css';

const LocationModal = () => {
  const { userLocation, setUserLocation, setLocationModalOpen } = useStore();
  const [city, setCity] = useState(userLocation.city);
  const [college, setCollege] = useState(userLocation.college);

  const handleSubmit = (e) => {
    e.preventDefault();
    setUserLocation({ city, college });
    toast.success('Location updated successfully!');
    setLocationModalOpen(false);
  };

  const handleDetect = () => {
    toast.promise(
      new Promise(resolve => setTimeout(resolve, 1500)),
      {
        loading: 'Detecting location...',
        success: () => {
          setCity('Bangalore');
          setCollege('BMS College of Engineering');
          return 'Location detected!';
        },
        error: 'Failed to detect location',
      }
    );
  };

  return (
    <div className="modal-overlay" onClick={() => setLocationModalOpen(false)}>
      <motion.div 
        className="modal-content" 
        onClick={e => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
      >
        <div className="modal-header">
          <h2>Select Location & College</h2>
          <button className="close-btn" onClick={() => setLocationModalOpen(false)}>
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="modal-body">
          <div className="form-group">
            <label>City</label>
            <div className="input-with-icon">
              <MapPin size={18} className="input-icon" />
              <input 
                type="text" 
                className="input-field" 
                value={city}
                onChange={e => setCity(e.target.value)}
                placeholder="e.g. Bangalore, Delhi, Mumbai"
                required
              />
            </div>
            <button type="button" className="location-detect-btn" onClick={handleDetect}>
              <Navigation size={14} /> Detect my location
            </button>
          </div>

          <div className="form-group">
            <label>College / University Tag</label>
            <div className="input-with-icon">
              <span className="input-icon" style={{fontWeight: 'bold', fontSize: '18px'}}>@</span>
              <input 
                type="text" 
                className="input-field" 
                value={college}
                onChange={e => setCollege(e.target.value)}
                placeholder="e.g. RV College of Engineering"
                required
              />
            </div>
            <p className="helper-text">Tagging your college helps you network and find items locally on campus.</p>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setLocationModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Location</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default LocationModal;
