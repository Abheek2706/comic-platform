/**
 * Add Comic Page
 * Form to create new comic
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiBook, FiUsers, FiDollarSign, FiStar, FiUpload, FiLogOut, FiArrowLeft } from 'react-icons/fi';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';
import './AdminPages.css';

const GENRES = [
    'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy',
    'Horror', 'Mystery', 'Romance', 'Sci-Fi', 'Superhero', 'Thriller', 'Other'
];

const AddComicPage = () => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        genre: 'Action',
        author: '',
        publisher: '',
        price: 100,
        previewPageCount: 3,
    });
    const [coverImage, setCoverImage] = useState(null);
    const [coverPreview, setCoverPreview] = useState('');
    const [pages, setPages] = useState([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'price' || name === 'previewPageCount' ? parseInt(value) : value
        }));
    };

    const handleCoverChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setCoverImage(file);
            setCoverPreview(URL.createObjectURL(file));
        }
    };

    const handlePagesChange = (e) => {
        setPages(Array.from(e.target.files));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.title || !formData.description || !formData.author) {
            toast.error('Please fill in all required fields');
            return;
        }

        if (!coverImage) {
            toast.error('Please upload a cover image');
            return;
        }

        setLoading(true);

        try {
            // Create comic
            const comicResponse = await adminAPI.createComic({
                ...formData,
                coverImage: coverImage,
            });

            if (comicResponse.data.success) {
                const comicId = comicResponse.data.data.comic._id;

                // Upload pages if any
                if (pages.length > 0) {
                    await adminAPI.uploadPages(comicId, pages);
                }

                toast.success('Comic created successfully!');
                navigate('/admin/comics');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create comic');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('isAdmin');
        navigate('/admin/login');
    };

    return (
        <div className="admin-page">
            {/* Sidebar */}
            <aside className="admin-sidebar">
                <div className="admin-logo">
                    <FiBook />
                    <span>Admin Panel</span>
                </div>

                <nav className="admin-nav">
                    <Link to="/admin/dashboard" className="nav-item">
                        <FiStar /> Dashboard
                    </Link>
                    <Link to="/admin/comics" className="nav-item active">
                        <FiBook /> Comics
                    </Link>
                    <Link to="/admin/users" className="nav-item">
                        <FiUsers /> Users
                    </Link>
                    <Link to="/admin/purchases" className="nav-item">
                        <FiDollarSign /> Purchases
                    </Link>
                </nav>

                <button className="logout-btn" onClick={handleLogout}>
                    <FiLogOut /> Logout
                </button>
            </aside>

            {/* Main Content */}
            <main className="admin-main">
                <header className="admin-header">
                    <Link to="/admin/comics" className="back-link">
                        <FiArrowLeft /> Back to Comics
                    </Link>
                    <h1>Add New Comic</h1>
                </header>

                <form onSubmit={handleSubmit} className="admin-form">
                    <div className="form-grid">
                        {/* Left Column - Cover */}
                        <div className="form-section">
                            <h3>Cover Image</h3>
                            <div className="cover-upload">
                                {coverPreview ? (
                                    <img src={coverPreview} alt="Cover preview" className="cover-preview" />
                                ) : (
                                    <div className="upload-placeholder">
                                        <FiUpload />
                                        <span>Upload Cover</span>
                                    </div>
                                )}
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleCoverChange}
                                    className="file-input"
                                />
                            </div>
                        </div>

                        {/* Right Column - Details */}
                        <div className="form-section">
                            <h3>Comic Details</h3>

                            <div className="form-group">
                                <label className="form-label">Title *</label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    className="form-input"
                                    placeholder="Comic title"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Description *</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    className="form-textarea"
                                    placeholder="Comic description"
                                    rows={4}
                                />
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Genre</label>
                                    <select
                                        name="genre"
                                        value={formData.genre}
                                        onChange={handleChange}
                                        className="form-select"
                                    >
                                        {GENRES.map(genre => (
                                            <option key={genre} value={genre}>{genre}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Author *</label>
                                    <input
                                        type="text"
                                        name="author"
                                        value={formData.author}
                                        onChange={handleChange}
                                        className="form-input"
                                        placeholder="Author name"
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Price (₹)</label>
                                    <input
                                        type="number"
                                        name="price"
                                        value={formData.price}
                                        onChange={handleChange}
                                        className="form-input"
                                        min="0"
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Preview Pages</label>
                                    <input
                                        type="number"
                                        name="previewPageCount"
                                        value={formData.previewPageCount}
                                        onChange={handleChange}
                                        className="form-input"
                                        min="1"
                                        max="5"
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Publisher</label>
                                <input
                                    type="text"
                                    name="publisher"
                                    value={formData.publisher}
                                    onChange={handleChange}
                                    className="form-input"
                                    placeholder="Publisher name (optional)"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Pages Upload */}
                    <div className="form-section full-width">
                        <h3>Comic Pages</h3>
                        <p className="section-hint">Upload comic pages in order. You can add more pages later.</p>

                        <div className="pages-upload">
                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handlePagesChange}
                                className="file-input"
                                id="pages-input"
                            />
                            <label htmlFor="pages-input" className="upload-btn">
                                <FiUpload /> Select Pages ({pages.length} selected)
                            </label>
                        </div>

                        {pages.length > 0 && (
                            <div className="pages-preview">
                                {pages.map((page, index) => (
                                    <div key={index} className="page-thumb">
                                        <img src={URL.createObjectURL(page)} alt={`Page ${index + 1}`} />
                                        <span>{index + 1}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="form-actions">
                        <Link to="/admin/comics" className="btn btn-secondary">
                            Cancel
                        </Link>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Creating...' : 'Create Comic'}
                        </button>
                    </div>
                </form>
            </main>
        </div>
    );
};

export default AddComicPage;
