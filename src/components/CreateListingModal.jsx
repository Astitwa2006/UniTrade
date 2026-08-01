import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { X, Upload, IndianRupee } from 'lucide-react';
import toast from 'react-hot-toast';
import { useStore } from '../store/useStore';
import { supabase } from '../lib/supabase';
import './Modal.css';
import './CreateListing.css';

const CreateListingModal = () => {
  const { userLocation, setCreateModalOpen, userSession, fetchListings } = useStore();
  const [listingType, setListingType] = useState('sell'); // 'sell' or 'rent'
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setImageFile(file);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!title || !description || !price || !category) {
      toast.error('Please fill out all required fields.');
      return;
    }
    
    if (!userSession) {
      toast.error('You must be logged in to post an item.');
      return;
    }

    setLoading(true);
    const toastId = toast.loading('Uploading listing...');

    try {
      let uploadedImageUrl = null;

      // Upload image to Supabase Storage if selected
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${userSession.user.id}/${fileName}`;

        const { error: uploadError, data } = await supabase.storage
          .from('item-images')
          .upload(filePath, imageFile);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('item-images')
          .getPublicUrl(filePath);
          
        uploadedImageUrl = publicUrl;
      }

      // Insert into listings table
      const { error: insertError } = await supabase
        .from('listings')
        .insert([{
          seller_id: userSession.user.id,
          title,
          description,
          price: Number(price),
          category,
          type: listingType,
          college: userLocation.college,
          city: userLocation.city,
          image_url: uploadedImageUrl
        }]);

      if (insertError) throw insertError;

      toast.success('Your listing has been posted!', { id: toastId });
      fetchListings(); // Refresh feed
      setCreateModalOpen(false);

    } catch (error) {
      toast.error(error.message, { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={() => setCreateModalOpen(false)}>
      <motion.div 
        className="modal-content create-listing-modal" 
        onClick={e => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
      >
        <div className="modal-header">
          <h2>Create New Listing</h2>
          <button className="close-btn" onClick={() => setCreateModalOpen(false)}>
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="modal-body">
          <div className="listing-type-selector">
            <button 
              type="button" 
              className={`type-btn ${listingType === 'sell' ? 'active' : ''}`}
              onClick={() => setListingType('sell')}
            >
              Sell Item
            </button>
            <button 
              type="button" 
              className={`type-btn ${listingType === 'rent' ? 'active' : ''}`}
              onClick={() => setListingType('rent')}
            >
              Rent Item
            </button>
          </div>

          <div className="image-upload-area" onClick={() => fileInputRef.current.click()}>
            {imagePreview ? (
              <img src={imagePreview} alt="Preview" className="image-preview" />
            ) : (
              <>
                <Upload size={32} className="upload-icon" />
                <p>Drag and drop images here, or click to browse</p>
                <span className="subtitle">Max 5MB</span>
              </>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              style={{ display: 'none' }} 
              accept="image/*" 
              onChange={handleImageUpload} 
            />
          </div>

          <div className="form-group">
            <label>Item Title</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. Casio fx-991EX Scientific Calculator" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required 
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea 
              className="input-field" 
              rows="3" 
              placeholder="Condition, age, why you're selling..." 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            ></textarea>
          </div>

          <div className="form-row">
            <div className="form-group flex-1">
              <label>{listingType === 'rent' ? 'Rental Price (per day)' : 'Price'}</label>
              <div className="input-with-icon">
                <IndianRupee size={18} className="input-icon" />
                <input 
                  type="number" 
                  className="input-field" 
                  placeholder="0" 
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required 
                />
              </div>
            </div>
            
            <div className="form-group flex-1">
              <label>Category</label>
              <select 
                className="input-field" 
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                <option value="">Select Category</option>
                <option value="electronics">Electronics/Calculators</option>
                <option value="books">Books/Notes</option>
                <option value="tools">Instruments/Tools (Drafters etc.)</option>
                <option value="clothing">Clothing (Lab Coats etc.)</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>College Tag</label>
            <input type="text" className="input-field" value={userLocation.college} disabled />
            <p className="helper-text">This item will be prioritized for students in your college network.</p>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setCreateModalOpen(false)} disabled={loading}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Posting...' : 'Post Listing'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateListingModal;
