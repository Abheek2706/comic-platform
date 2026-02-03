/**
 * Comic Detail Page
 * Shows comic info, preview, and payment options
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiStar, FiEye, FiBook, FiLock, FiCreditCard, FiArrowLeft } from 'react-icons/fi';
import { comicsAPI, paymentAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Loading from '../../components/common/Loading';
import toast from 'react-hot-toast';
import './ComicDetailPage.css';

const ComicDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, isAuthenticated, hasActiveSubscription } = useAuth();

    const [comic, setComic] = useState(null);
    const [access, setAccess] = useState(null);
    const [loading, setLoading] = useState(true);
    const [paymentLoading, setPaymentLoading] = useState(false);

    useEffect(() => {
        fetchComicDetails();
    }, [id]);

    useEffect(() => {
        if (isAuthenticated && comic) {
            checkAccess();
        }
    }, [isAuthenticated, comic]);

    const fetchComicDetails = async () => {
        try {
            const response = await comicsAPI.getById(id);
            if (response.data.success) {
                setComic(response.data.data.comic);
            }
        } catch (error) {
            console.error('Error fetching comic:', error);
            toast.error('Failed to load comic details');
        } finally {
            setLoading(false);
        }
    };

    const checkAccess = async () => {
        try {
            const response = await paymentAPI.checkAccess(id);
            if (response.data.success) {
                setAccess(response.data.data);
            }
        } catch (error) {
            console.error('Error checking access:', error);
        }
    };

    const handleRent = async () => {
        if (!isAuthenticated) {
            toast.error('Please login to rent this comic');
            navigate('/login', { state: { from: { pathname: `/comics/${id}` } } });
            return;
        }

        setPaymentLoading(true);

        try {
            const response = await paymentAPI.createRentOrder(id);

            if (response.data.success) {
                const { order, key } = response.data.data;

                // Initialize Razorpay
                const options = {
                    key: key,
                    amount: order.amount,
                    currency: order.currency,
                    name: 'ComicVerse',
                    description: `Rent: ${comic.title}`,
                    order_id: order.id,
                    handler: async function (response) {
                        try {
                            const verifyResponse = await paymentAPI.verifyPayment({
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                            });

                            if (verifyResponse.data.success) {
                                toast.success('Payment successful! You can now read the full comic.');
                                checkAccess();
                            }
                        } catch (error) {
                            toast.error('Payment verification failed');
                        }
                    },
                    prefill: {
                        name: user?.name,
                        email: user?.email,
                    },
                    theme: {
                        color: '#8B5CF6',
                    },
                };

                const razorpay = new window.Razorpay(options);
                razorpay.open();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create order');
        } finally {
            setPaymentLoading(false);
        }
    };

    const handleSubscribe = async () => {
        if (!isAuthenticated) {
            toast.error('Please login to subscribe');
            navigate('/login', { state: { from: { pathname: `/comics/${id}` } } });
            return;
        }

        setPaymentLoading(true);

        try {
            const response = await paymentAPI.createSubscriptionOrder();

            if (response.data.success) {
                const { order, key } = response.data.data;

                const options = {
                    key: key,
                    amount: order.amount,
                    currency: order.currency,
                    name: 'ComicVerse',
                    description: 'Premium Subscription - 1 Month',
                    order_id: order.id,
                    handler: async function (response) {
                        try {
                            const verifyResponse = await paymentAPI.verifyPayment({
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                            });

                            if (verifyResponse.data.success) {
                                toast.success('Subscription activated! You now have access to all comics.');
                                window.location.reload(); // Refresh to update user state
                            }
                        } catch (error) {
                            toast.error('Payment verification failed');
                        }
                    },
                    prefill: {
                        name: user?.name,
                        email: user?.email,
                    },
                    theme: {
                        color: '#8B5CF6',
                    },
                };

                const razorpay = new window.Razorpay(options);
                razorpay.open();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create subscription');
        } finally {
            setPaymentLoading(false);
        }
    };

    const handleRead = () => {
        navigate(`/comics/${id}/read`);
    };

    if (loading) {
        return <Loading message="Loading comic details..." />;
    }

    if (!comic) {
        return (
            <div className="comic-not-found">
                <h2>Comic not found</h2>
                <button onClick={() => navigate('/comics')} className="btn btn-primary">
                    Browse Comics
                </button>
            </div>
        );
    }

    const hasFullAccess = access?.hasAccess || hasActiveSubscription();

    return (
        <div className="comic-detail-page">
            <div className="container">
                {/* Back Button */}
                <button onClick={() => navigate(-1)} className="back-btn">
                    <FiArrowLeft /> Back
                </button>

                <div className="comic-detail-grid">
                    {/* Cover Image */}
                    <div className="comic-cover-section">
                        <div className="cover-wrapper">
                            <img src={comic.coverImage} alt={comic.title} />
                        </div>
                    </div>

                    {/* Comic Info */}
                    <div className="comic-info-section">
                        <span className="genre-badge">{comic.genre}</span>
                        <h1 className="comic-title">{comic.title}</h1>
                        <p className="comic-author">by {comic.author}</p>

                        {/* Stats */}
                        <div className="comic-stats">
                            <div className="stat">
                                <FiStar className="stat-icon star" />
                                <span>{comic.rating?.average?.toFixed(1) || '0.0'}</span>
                            </div>
                            <div className="stat">
                                <FiEye className="stat-icon" />
                                <span>{comic.views || 0} views</span>
                            </div>
                            <div className="stat">
                                <FiBook className="stat-icon" />
                                <span>{comic.totalPages || 0} pages</span>
                            </div>
                        </div>

                        {/* Description */}
                        <div className="comic-description">
                            <h3>Description</h3>
                            <p>{comic.description}</p>
                        </div>

                        {/* Publisher */}
                        {comic.publisher && (
                            <p className="comic-publisher">
                                Publisher: <strong>{comic.publisher}</strong>
                            </p>
                        )}

                        {/* Access Status & Actions */}
                        <div className="comic-actions">
                            {hasFullAccess ? (
                                <div className="access-granted">
                                    <div className="access-badge">
                                        ✓ You have full access
                                        {access?.accessType && (
                                            <span className="access-type">({access.accessType})</span>
                                        )}
                                    </div>
                                    <button onClick={handleRead} className="btn btn-primary btn-lg">
                                        <FiBook /> Read Now
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="access-locked">
                                        <FiLock className="lock-icon" />
                                        <p>Preview available - Purchase to read full comic</p>
                                    </div>

                                    <div className="purchase-options">
                                        <button
                                            onClick={handleRent}
                                            className="btn btn-secondary btn-lg"
                                            disabled={paymentLoading}
                                        >
                                            <FiCreditCard />
                                            {paymentLoading ? 'Processing...' : `Rent for ₹${comic.price || 100}`}
                                        </button>

                                        <button
                                            onClick={handleSubscribe}
                                            className="btn btn-primary btn-lg"
                                            disabled={paymentLoading}
                                        >
                                            ✨ Subscribe for ₹499/month
                                        </button>
                                    </div>

                                    <button onClick={handleRead} className="btn btn-outline preview-btn">
                                        Preview First {comic.previewPageCount || 3} Pages
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ComicDetailPage;
