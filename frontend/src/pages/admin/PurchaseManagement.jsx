/**
 * Purchase Management Page
 * View all purchases/subscriptions
 */

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiBook, FiUsers, FiDollarSign, FiStar, FiLogOut } from 'react-icons/fi';
import { adminAPI } from '../../services/api';
import Loading from '../../components/common/Loading';
import './AdminPages.css';

const PurchaseManagement = () => {
    const [purchases, setPurchases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({ page: 1, pages: 1 });
    const [filter, setFilter] = useState({ type: '', status: '' });
    const navigate = useNavigate();

    useEffect(() => {
        fetchPurchases();
    }, [pagination.page, filter]);

    const fetchPurchases = async () => {
        try {
            const params = {
                page: pagination.page,
                limit: 10,
                ...filter
            };
            const response = await adminAPI.getPurchases(params);
            if (response.data.success) {
                setPurchases(response.data.data.purchases);
                setPagination(p => ({ ...p, ...response.data.data.pagination }));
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
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('isAdmin');
        navigate('/admin/login');
    };

    if (loading) {
        return <Loading message="Loading purchases..." />;
    }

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
                    <Link to="/admin/comics" className="nav-item">
                        <FiBook /> Comics
                    </Link>
                    <Link to="/admin/users" className="nav-item">
                        <FiUsers /> Users
                    </Link>
                    <Link to="/admin/purchases" className="nav-item active">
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
                    <h1>Purchase Management</h1>
                    <div className="filter-group">
                        <select
                            value={filter.type}
                            onChange={(e) => setFilter(f => ({ ...f, type: e.target.value }))}
                            className="filter-select"
                        >
                            <option value="">All Types</option>
                            <option value="rent">Rentals</option>
                            <option value="subscription">Subscriptions</option>
                        </select>
                        <select
                            value={filter.status}
                            onChange={(e) => setFilter(f => ({ ...f, status: e.target.value }))}
                            className="filter-select"
                        >
                            <option value="">All Status</option>
                            <option value="completed">Completed</option>
                            <option value="pending">Pending</option>
                            <option value="failed">Failed</option>
                        </select>
                    </div>
                </header>

                <div className="admin-table-wrapper">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>User</th>
                                <th>Type</th>
                                <th>Comic</th>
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
                                        <div className="user-cell">
                                            <span className="user-name">{purchase.userId?.name}</span>
                                            <span className="user-email">{purchase.userId?.email}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`type-badge ${purchase.type}`}>
                                            {purchase.type === 'subscription' ? '✨ Subscription' : '📖 Rental'}
                                        </span>
                                    </td>
                                    <td>
                                        {purchase.type === 'rent' && purchase.comicId
                                            ? purchase.comicId.title
                                            : '-'}
                                    </td>
                                    <td className="amount">₹{purchase.amount}</td>
                                    <td>
                                        <span className={`status-badge ${purchase.status}`}>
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

                {/* Pagination */}
                {pagination.pages > 1 && (
                    <div className="admin-pagination">
                        <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
                            disabled={pagination.page === 1}
                        >
                            Previous
                        </button>
                        <span>Page {pagination.page} of {pagination.pages}</span>
                        <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
                            disabled={pagination.page === pagination.pages}
                        >
                            Next
                        </button>
                    </div>
                )}
            </main>
        </div>
    );
};

export default PurchaseManagement;
