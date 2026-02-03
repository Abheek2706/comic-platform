/**
 * Comic Management Page
 * Admin CRUD for comics
 */

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiBook, FiUsers, FiDollarSign, FiStar, FiPlus, FiEdit, FiTrash2, FiLogOut, FiEye } from 'react-icons/fi';
import { adminAPI } from '../../services/api';
import Loading from '../../components/common/Loading';
import toast from 'react-hot-toast';
import './AdminPages.css';

const ComicManagement = () => {
    const [comics, setComics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({ page: 1, pages: 1 });
    const navigate = useNavigate();

    useEffect(() => {
        fetchComics();
    }, [pagination.page]);

    const fetchComics = async () => {
        try {
            const response = await adminAPI.getComics({ page: pagination.page, limit: 10 });
            if (response.data.success) {
                setComics(response.data.data.comics);
                setPagination(p => ({ ...p, ...response.data.data.pagination }));
            }
        } catch (error) {
            console.error('Error fetching comics:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this comic?')) return;

        try {
            await adminAPI.deleteComic(id);
            toast.success('Comic deleted successfully');
            fetchComics();
        } catch (error) {
            toast.error('Failed to delete comic');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('isAdmin');
        navigate('/admin/login');
    };

    if (loading) {
        return <Loading message="Loading comics..." />;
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
                    <h1>Comic Management</h1>
                    <Link to="/admin/comics/new" className="btn btn-primary">
                        <FiPlus /> Add Comic
                    </Link>
                </header>

                <div className="admin-table-wrapper">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Cover</th>
                                <th>Title</th>
                                <th>Genre</th>
                                <th>Author</th>
                                <th>Pages</th>
                                <th>Price</th>
                                <th>Views</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {comics.map((comic) => (
                                <tr key={comic._id}>
                                    <td>
                                        <img
                                            src={comic.coverImage}
                                            alt={comic.title}
                                            className="comic-thumbnail"
                                        />
                                    </td>
                                    <td className="title-cell">{comic.title}</td>
                                    <td>
                                        <span className="genre-badge">{comic.genre}</span>
                                    </td>
                                    <td>{comic.author}</td>
                                    <td>{comic.totalPages || 0}</td>
                                    <td>₹{comic.price}</td>
                                    <td>{comic.views || 0}</td>
                                    <td>
                                        <span className={`status-badge ${comic.isPublished ? 'published' : 'draft'}`}>
                                            {comic.isPublished ? 'Published' : 'Draft'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="action-buttons">
                                            <Link to={`/comics/${comic._id}`} className="action-btn view" title="View">
                                                <FiEye />
                                            </Link>
                                            <Link to={`/admin/comics/${comic._id}/edit`} className="action-btn edit" title="Edit">
                                                <FiEdit />
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(comic._id)}
                                                className="action-btn delete"
                                                title="Delete"
                                            >
                                                <FiTrash2 />
                                            </button>
                                        </div>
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

export default ComicManagement;
