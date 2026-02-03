/**
 * Admin Dashboard Page
 * Overview with statistics
 */

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiUsers, FiBook, FiDollarSign, FiStar, FiPlus, FiLogOut } from 'react-icons/fi';
import { adminAPI } from '../../services/api';
import Loading from '../../components/common/Loading';
import './AdminPages.css';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [recentPurchases, setRecentPurchases] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await adminAPI.getDashboard();
            if (response.data.success) {
                setStats(response.data.data.stats);
                setRecentPurchases(response.data.data.recentPurchases);
            }
        } catch (error) {
            console.error('Error fetching dashboard:', error);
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

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    if (loading) {
        return <Loading message="Loading dashboard..." />;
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
                    <Link to="/admin/dashboard" className="nav-item active">
                        <FiStar /> Dashboard
                    </Link>
                    <Link to="/admin/comics" className="nav-item">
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
                    <h1>Dashboard</h1>
                    <Link to="/admin/comics/new" className="btn btn-primary">
                        <FiPlus /> Add Comic
                    </Link>
                </header>

                {/* Stats Grid */}
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon users">
                            <FiUsers />
                        </div>
                        <div className="stat-info">
                            <span className="stat-value">{stats?.totalUsers || 0}</span>
                            <span className="stat-label">Total Users</span>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon comics">
                            <FiBook />
                        </div>
                        <div className="stat-info">
                            <span className="stat-value">{stats?.totalComics || 0}</span>
                            <span className="stat-label">Total Comics</span>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon subscribers">
                            <FiStar />
                        </div>
                        <div className="stat-info">
                            <span className="stat-value">{stats?.activeSubscribers || 0}</span>
                            <span className="stat-label">Active Subscribers</span>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon revenue">
                            <FiDollarSign />
                        </div>
                        <div className="stat-info">
                            <span className="stat-value">₹{stats?.totalRevenue || 0}</span>
                            <span className="stat-label">Total Revenue</span>
                        </div>
                    </div>
                </div>

                {/* Recent Purchases */}
                <section className="admin-section">
                    <div className="section-header">
                        <h2>Recent Purchases</h2>
                        <Link to="/admin/purchases" className="view-all">View All</Link>
                    </div>

                    <div className="admin-table-wrapper">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Type</th>
                                    <th>Amount</th>
                                    <th>Date</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentPurchases.map((purchase) => (
                                    <tr key={purchase._id}>
                                        <td>
                                            <div className="user-cell">
                                                <span className="user-name">{purchase.userId?.name}</span>
                                                <span className="user-email">{purchase.userId?.email}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`type-badge ${purchase.type}`}>
                                                {purchase.type}
                                            </span>
                                        </td>
                                        <td className="amount">₹{purchase.amount}</td>
                                        <td>{formatDate(purchase.createdAt)}</td>
                                        <td>
                                            <span className={`status-badge ${purchase.status}`}>
                                                {purchase.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </div>
    );
};

export default AdminDashboard;
