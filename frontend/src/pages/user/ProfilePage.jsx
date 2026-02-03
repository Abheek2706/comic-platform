/**
 * User Profile Page
 * Shows user info, subscription status, and rented comics
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiUser, FiMail, FiCalendar, FiStar, FiBook, FiCreditCard } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { paymentAPI } from '../../services/api';
import Loading from '../../components/common/Loading';
import './ProfilePage.css';

const ProfilePage = () => {
    const { user, hasActiveSubscription } = useAuth();
    const [purchases, setPurchases] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPurchases();
    }, []);

    const fetchPurchases = async () => {
        try {
            const response = await paymentAPI.getHistory();
            if (response.data.success) {
                setPurchases(response.data.data.purchases);
            }
        } catch (error) {
            console.error('Error fetching purchases:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const isExpired = (date) => {
        return new Date() > new Date(date);
    };

    // Filter active rentals
    const activeRentals = purchases.filter(
        (p) => p.type === 'rent' && p.status === 'completed' && !isExpired(p.expiresAt)
    );

    return (
        <div className="profile-page">
            <div className="container">
                <h1 className="page-title">My Profile</h1>

                <div className="profile-grid">
                    {/* User Info Card */}
                    <div className="card user-info-card">
                        <div className="user-avatar">
                            <FiUser />
                        </div>
                        <h2>{user?.name}</h2>
                        <div className="user-details">
                            <p>
                                <FiMail /> {user?.email}
                            </p>
                            <p>
                                <FiCalendar /> Joined {formatDate(user?.createdAt || new Date())}
                            </p>
                        </div>
                    </div>

                    {/* Subscription Card */}
                    <div className="card subscription-card">
                        <div className="card-header">
                            <h3><FiStar /> Subscription Status</h3>
                        </div>
                        <div className="card-body">
                            {hasActiveSubscription() ? (
                                <div className="subscription-active">
                                    <div className="status-badge active">
                                        ✨ Premium Active
                                    </div>
                                    <p>
                                        Your subscription expires on{' '}
                                        <strong>{formatDate(user?.subscription?.expiresAt)}</strong>
                                    </p>
                                    <p className="subscription-perk">
                                        You have unlimited access to all comics!
                                    </p>
                                </div>
                            ) : (
                                <div className="subscription-inactive">
                                    <div className="status-badge inactive">
                                        No Active Subscription
                                    </div>
                                    <p>
                                        Subscribe to get unlimited access to all comics for just ₹499/month.
                                    </p>
                                    <Link to="/comics" className="btn btn-primary">
                                        Get Premium
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* My Library */}
                    <div className="card library-card">
                        <div className="card-header">
                            <h3><FiBook /> My Library</h3>
                            <Link to="/payments" className="view-all-link">
                                View All Purchases
                            </Link>
                        </div>
                        <div className="card-body">
                            {loading ? (
                                <Loading message="Loading library..." />
                            ) : activeRentals.length === 0 ? (
                                <div className="empty-library">
                                    <p>You haven't rented any comics yet.</p>
                                    <Link to="/comics" className="btn btn-secondary">
                                        Browse Comics
                                    </Link>
                                </div>
                            ) : (
                                <div className="library-grid">
                                    {activeRentals.slice(0, 4).map((rental) => (
                                        <Link
                                            key={rental._id}
                                            to={`/comics/${rental.comicId?._id}`}
                                            className="library-item"
                                        >
                                            <img
                                                src={rental.comicId?.coverImage}
                                                alt={rental.comicId?.title}
                                            />
                                            <div className="library-item-info">
                                                <h4>{rental.comicId?.title}</h4>
                                                <p>Expires: {formatDate(rental.expiresAt)}</p>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="card actions-card">
                        <div className="card-header">
                            <h3><FiCreditCard /> Quick Actions</h3>
                        </div>
                        <div className="card-body">
                            <Link to="/comics" className="action-btn">
                                <FiBook />
                                <span>Browse Comics</span>
                            </Link>
                            <Link to="/payments" className="action-btn">
                                <FiCreditCard />
                                <span>Payment History</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;
