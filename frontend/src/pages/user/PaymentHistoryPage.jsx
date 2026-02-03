/**
 * Payment History Page
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiCreditCard, FiCheck, FiClock, FiX } from 'react-icons/fi';
import { paymentAPI } from '../../services/api';
import Loading from '../../components/common/Loading';
import './PaymentHistoryPage.css';

const PaymentHistoryPage = () => {
    const [purchases, setPurchases] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPaymentHistory();
    }, []);

    const fetchPaymentHistory = async () => {
        try {
            const response = await paymentAPI.getHistory();
            if (response.data.success) {
                setPurchases(response.data.data.purchases);
            }
        } catch (error) {
            console.error('Error fetching payment history:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'completed':
                return <FiCheck className="status-icon success" />;
            case 'pending':
                return <FiClock className="status-icon warning" />;
            case 'failed':
                return <FiX className="status-icon error" />;
            default:
                return null;
        }
    };

    return (
        <div className="payment-history-page">
            <div className="container">
                <h1 className="page-title">
                    <FiCreditCard /> Payment History
                </h1>

                {loading ? (
                    <Loading message="Loading payment history..." />
                ) : purchases.length === 0 ? (
                    <div className="empty-state">
                        <h3>No payments yet</h3>
                        <p>When you rent comics or subscribe, your payments will appear here.</p>
                        <Link to="/comics" className="btn btn-primary">
                            Browse Comics
                        </Link>
                    </div>
                ) : (
                    <div className="payments-table-wrapper">
                        <table className="payments-table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Type</th>
                                    <th>Description</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                    <th>Expires</th>
                                </tr>
                            </thead>
                            <tbody>
                                {purchases.map((purchase) => (
                                    <tr key={purchase._id}>
                                        <td>{formatDate(purchase.createdAt)}</td>
                                        <td>
                                            <span className={`type-badge ${purchase.type}`}>
                                                {purchase.type === 'subscription' ? '✨ Subscription' : '📖 Rental'}
                                            </span>
                                        </td>
                                        <td>
                                            {purchase.type === 'subscription' ? (
                                                'Premium Monthly Subscription'
                                            ) : (
                                                <Link
                                                    to={`/comics/${purchase.comicId?._id}`}
                                                    className="comic-link"
                                                >
                                                    {purchase.comicId?.title || 'Comic'}
                                                </Link>
                                            )}
                                        </td>
                                        <td className="amount">₹{purchase.amount}</td>
                                        <td>
                                            <span className={`status ${purchase.status}`}>
                                                {getStatusIcon(purchase.status)}
                                                {purchase.status}
                                            </span>
                                        </td>
                                        <td>
                                            {purchase.status === 'completed'
                                                ? formatDate(purchase.expiresAt)
                                                : '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PaymentHistoryPage;
