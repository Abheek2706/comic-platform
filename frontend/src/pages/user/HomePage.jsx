import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiStar, FiUsers, FiBook, FiShield } from 'react-icons/fi';
import { comicsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import ComicCard from '../../components/common/ComicCard';
import Loading from '../../components/common/Loading';
import './HomePage.css';

const HomePage = () => {
    const [featuredComics, setFeaturedComics] = useState([]);
    const [loading, setLoading] = useState(true);
    const { isAuthenticated } = useAuth();

    useEffect(() => {
        fetchFeaturedComics();
    }, []);

    const fetchFeaturedComics = async () => {
        try {
            const response = await comicsAPI.getAll({ limit: 8, sort: 'popular' });
            if (response.data.success) {
                setFeaturedComics(response.data.data.comics);
            }
        } catch (error) {
            console.error('Error fetching comics:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="home-page">
            {/* Hero Section */}
            <section className="hero-section">
                <div className="hero-bg">
                    <div className="hero-gradient"></div>
                </div>
                <div className="hero-content">
                    <div className="hero-badge">
                        <FiStar /> Premium Comics Platform
                    </div>
                    <h1 className="hero-title">
                        Dive into the World of
                        <span className="gradient-text"> Infinite Comics</span>
                    </h1>
                    <p className="hero-description">
                        Explore thousands of comic books from top publishers.
                        Read anywhere, anytime with our premium subscription or rent individual titles.
                    </p>
                    <div className="hero-buttons">
                        <Link to="/comics" className="btn btn-primary btn-lg">
                            Start Reading <FiArrowRight />
                        </Link>
                        <Link
                            to={isAuthenticated ? "/profile" : "/register"}
                            className="btn btn-outline btn-lg"
                        >
                            {isAuthenticated ? "Go to Dashboard" : "Get Premium"}
                        </Link>
                    </div>
                    <div className="hero-stats">
                        <div className="stat-item">
                            <span className="stat-number">10K+</span>
                            <span className="stat-label">Comics</span>
                        </div>
                        <div className="stat-divider"></div>
                        <div className="stat-item">
                            <span className="stat-number">50K+</span>
                            <span className="stat-label">Readers</span>
                        </div>
                        <div className="stat-divider"></div>
                        <div className="stat-item">
                            <span className="stat-number">100+</span>
                            <span className="stat-label">Publishers</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="features-section">
                <div className="container">
                    <div className="features-grid">
                        <div className="feature-card">
                            <div className="feature-icon">
                                <FiBook />
                            </div>
                            <h3>Vast Library</h3>
                            <p>Access thousands of comics across all genres from superhero to manga.</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">
                                <FiUsers />
                            </div>
                            <h3>Community</h3>
                            <p>Join a community of comic enthusiasts and share your reading experiences.</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">
                                <FiShield />
                            </div>
                            <h3>Secure Payments</h3>
                            <p>Safe and secure payments through Razorpay. Rent or subscribe easily.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Featured Comics Section */}
            <section className="featured-section">
                <div className="container">
                    <div className="section-header">
                        <div>
                            <h2 className="section-title">Featured Comics</h2>
                            <p className="section-subtitle">Discover our most popular titles</p>
                        </div>
                        <Link to="/comics" className="see-all-link">
                            See All <FiArrowRight />
                        </Link>
                    </div>

                    {loading ? (
                        <Loading message="Loading comics..." />
                    ) : (
                        <div className="comics-grid">
                            {featuredComics.map((comic) => (
                                <ComicCard key={comic._id} comic={comic} />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Pricing Section */}
            <section className="pricing-section">
                <div className="container">
                    <div className="section-header centered">
                        <h2 className="section-title">Simple Pricing</h2>
                        <p className="section-subtitle">Choose what works best for you</p>
                    </div>

                    <div className="pricing-grid">
                        {/* Rent Option */}
                        <div className="pricing-card">
                            <div className="pricing-header">
                                <h3>Single Rental</h3>
                                <div className="price">
                                    <span className="amount">₹100</span>
                                    <span className="period">/ comic</span>
                                </div>
                            </div>
                            <ul className="pricing-features">
                                <li>✓ Access to one comic</li>
                                <li>✓ 30 days access</li>
                                <li>✓ Read on any device</li>
                                <li>✓ High quality pages</li>
                            </ul>
                            <Link to="/comics" className="btn btn-secondary">
                                Browse Comics
                            </Link>
                        </div>

                        {/* Subscription Option */}
                        <div className="pricing-card featured">
                            <div className="popular-badge">Most Popular</div>
                            <div className="pricing-header">
                                <h3>Premium Subscription</h3>
                                <div className="price">
                                    <span className="amount">₹499</span>
                                    <span className="period">/ month</span>
                                </div>
                            </div>
                            <ul className="pricing-features">
                                <li>✓ Access to ALL comics</li>
                                <li>✓ Unlimited reading</li>
                                <li>✓ New releases first</li>
                                <li>✓ Read on any device</li>
                                <li>✓ Ad-free experience</li>
                                <li>✓ Cancel anytime</li>
                            </ul>
                            <Link
                                to={isAuthenticated ? "/profile" : "/register"}
                                className="btn btn-primary"
                            >
                                {isAuthenticated ? "Manage Subscription" : "Get Premium"}
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta-section">
                <div className="container">
                    <div className="cta-content">
                        <h2>Ready to Start Reading?</h2>
                        <p>Join thousands of comic lovers and start your adventure today.</p>
                        {isAuthenticated ? (
                            <Link to="/comics" className="btn btn-primary btn-lg">
                                Browse Library
                            </Link>
                        ) : (
                            <Link to="/register" className="btn btn-primary btn-lg">
                                Create Free Account
                            </Link>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default HomePage;
