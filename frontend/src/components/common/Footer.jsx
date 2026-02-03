/**
 * Footer Component
 */

import { FiBook, FiGithub, FiTwitter, FiInstagram } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer-container">
                <div className="footer-grid">
                    {/* Brand */}
                    <div className="footer-brand">
                        <Link to="/" className="footer-logo">
                            <FiBook className="logo-icon" />
                            <span>ComicVerse</span>
                        </Link>
                        <p className="footer-description">
                            Your ultimate destination for digital comics.
                            Read thousands of comics from your favorite publishers.
                        </p>
                        <div className="social-links">
                            <a href="#" className="social-link"><FiTwitter /></a>
                            <a href="#" className="social-link"><FiInstagram /></a>
                            <a href="#" className="social-link"><FiGithub /></a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="footer-links">
                        <h4>Quick Links</h4>
                        <ul>
                            <li><Link to="/">Home</Link></li>
                            <li><Link to="/comics">Browse Comics</Link></li>
                            <li><Link to="/login">Login</Link></li>
                            <li><Link to="/register">Sign Up</Link></li>
                        </ul>
                    </div>

                    {/* Categories */}
                    <div className="footer-links">
                        <h4>Categories</h4>
                        <ul>
                            <li><Link to="/comics?genre=Superhero">Superhero</Link></li>
                            <li><Link to="/comics?genre=Action">Action</Link></li>
                            <li><Link to="/comics?genre=Fantasy">Fantasy</Link></li>
                            <li><Link to="/comics?genre=Sci-Fi">Sci-Fi</Link></li>
                        </ul>
                    </div>

                    {/* Support */}
                    <div className="footer-links">
                        <h4>Support</h4>
                        <ul>
                            <li><a href="#">Help Center</a></li>
                            <li><a href="#">Terms of Service</a></li>
                            <li><a href="#">Privacy Policy</a></li>
                            <li><a href="#">Contact Us</a></li>
                        </ul>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p>&copy; {new Date().getFullYear()} ComicVerse. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
