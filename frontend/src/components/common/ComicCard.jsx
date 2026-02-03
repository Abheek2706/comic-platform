/**
 * Comic Card Component
 * Displays comic book preview with hover effects
 */

import { Link } from 'react-router-dom';
import { FiStar, FiEye, FiBook } from 'react-icons/fi';
import './ComicCard.css';

const ComicCard = ({ comic }) => {
    const {
        _id,
        title,
        coverImage,
        author,
        genre,
        price,
        rating,
        views,
        totalPages,
    } = comic;

    return (
        <Link to={`/comics/${_id}`} className="comic-card">
            {/* Cover Image */}
            <div className="comic-cover">
                <img src={coverImage} alt={title} loading="lazy" />
                <div className="comic-overlay">
                    <span className="read-btn">Read Now</span>
                </div>
                <span className="genre-badge">{genre}</span>
            </div>

            {/* Card Content */}
            <div className="comic-content">
                <h3 className="comic-title">{title}</h3>
                <p className="comic-author">by {author}</p>

                <div className="comic-meta">
                    <div className="meta-item">
                        <FiStar className="meta-icon star" />
                        <span>{rating?.average?.toFixed(1) || '0.0'}</span>
                    </div>
                    <div className="meta-item">
                        <FiEye className="meta-icon" />
                        <span>{views || 0}</span>
                    </div>
                    <div className="meta-item">
                        <FiBook className="meta-icon" />
                        <span>{totalPages || 0} pages</span>
                    </div>
                </div>

                <div className="comic-price">
                    <span className="price-label">Rent from</span>
                    <span className="price-value">₹{price || 100}</span>
                </div>
            </div>
        </Link>
    );
};

export default ComicCard;
