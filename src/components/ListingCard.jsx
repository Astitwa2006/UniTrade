import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, IndianRupee } from 'lucide-react';
import './ListingCard.css';

const ListingCard = ({ item }) => {
  return (
    <Link to={`/item/${item.id}`} className="listing-card card text-decoration-none">
      <div className="card-image-wrapper">
        <img src={item.image_url} alt={item.title} className="card-image" />
        <div className="card-badges">
          {item.type === 'sell' && <span className="badge badge-sell">For Sale</span>}
          {item.type === 'rent' && <span className="badge badge-rent">For Rent</span>}
        </div>
      </div>
      
      <div className="card-content">
        <h3 className="card-title">{item.title}</h3>
        <p className="card-price flex-center">
          <IndianRupee size={16} /> 
          {item.price} 
          {item.type === 'rent' && <span className="rent-period">/ day</span>}
        </p>
        
        <div className="card-meta">
          <div className="meta-item">
            <MapPin size={14} className="text-secondary" />
            <span>{item.college}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ListingCard;
