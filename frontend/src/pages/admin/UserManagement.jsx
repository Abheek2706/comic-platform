/**
 * User Management Page
 * View and manage users
 */

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiBook, FiUsers, FiDollarSign, FiStar, FiLogOut, FiMail, FiCalendar } from 'react-icons/fi';
import { adminAPI } from '../../services/api';
import Loading from '../../components/common/Loading';
import './AdminPages.css';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({ page: 1, pages: 1 });
    const navigate = useNavigate();

    useEffect(() => {
        fetchUsers();
    }, [pagination.page]);

    const fetchUsers = async () => {
        try {
            const response = await adminAPI.getUsers({ page: pagination.page, limit: 10 });
            if (response.data.success) {
                setUsers(response.data.data.users);
                setPagination(p => ({ ...p, ...response.data.data.pagination }));
            }
        } catch (error) {
            console.error('Error fetching users:', error);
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

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('isAdmin');
        navigate('/admin/login');
    };

    if (loading) {
        return <Loading message="Loading users..." />;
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
                    <Link to="/admin/users" className="nav-item active">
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
                    <h1>User Management</h1>
                    <span className="total-count">{pagination.total || 0} users</span>
                </header>

                <div className="admin-table-wrapper">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Joined</th>
                                <th>Subscription</th>
                                <th>Expires</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user) => (
                                <tr key={user._id}>
                                    <td>
                                        <div className="user-cell">
                                            <div className="user-avatar-small">
                                                {user.name?.charAt(0).toUpperCase()}
                                            </div>
                                            <span className="user-name">{user.name}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <span className="email-cell">
                                            <FiMail /> {user.email}
                                        </span>
                                    </td>
                                    <td>
                                        <span className="date-cell">
                                            <FiCalendar /> {formatDate(user.createdAt)}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`status-badge ${user.subscription?.isActive ? 'active' : 'inactive'}`}>
                                            {user.subscription?.isActive ? '✨ Premium' : 'Free'}
                                        </span>
                                    </td>
                                    <td>
                                        {user.subscription?.isActive && user.subscription?.expiresAt
                                            ? formatDate(user.subscription.expiresAt)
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

export default UserManagement;
