/**
 * Main App Component
 * Routing and layout configuration
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Components
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';

// User Pages
import HomePage from './pages/user/HomePage';
import LoginPage from './pages/user/LoginPage';
import RegisterPage from './pages/user/RegisterPage';
import ComicsPage from './pages/user/ComicsPage';
import ComicDetailPage from './pages/user/ComicDetailPage';
import ComicReaderPage from './pages/user/ComicReaderPage';
import ProfilePage from './pages/user/ProfilePage';
import PaymentHistoryPage from './pages/user/PaymentHistoryPage';

// Admin Pages
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import ComicManagement from './pages/admin/ComicManagement';
import AddComicPage from './pages/admin/AddComicPage';
import UserManagement from './pages/admin/UserManagement';
import PurchaseManagement from './pages/admin/PurchaseManagement';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return <div className="loading-screen">Loading...</div>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

// Admin Protected Route
const AdminRoute = ({ children }) => {
    const isAdmin = localStorage.getItem('isAdmin') === 'true';
    const token = localStorage.getItem('token');

    if (!token || !isAdmin) {
        return <Navigate to="/admin/login" replace />;
    }

    return children;
};

// Layout wrapper for user pages
const UserLayout = ({ children, hideNav = false }) => {
    return (
        <>
            {!hideNav && <Navbar />}
            {children}
            {!hideNav && <Footer />}
        </>
    );
};

function App() {
    return (
        <AuthProvider>
            <Router>
                <Toaster
                    position="top-right"
                    toastOptions={{
                        duration: 3000,
                        style: {
                            background: '#1a1a2e',
                            color: '#fff',
                            border: '1px solid rgba(139, 92, 246, 0.3)',
                        },
                        success: {
                            iconTheme: {
                                primary: '#10B981',
                                secondary: '#fff',
                            },
                        },
                        error: {
                            iconTheme: {
                                primary: '#EF4444',
                                secondary: '#fff',
                            },
                        },
                    }}
                />

                <Routes>
                    {/* Public User Routes */}
                    <Route
                        path="/"
                        element={
                            <UserLayout>
                                <HomePage />
                            </UserLayout>
                        }
                    />
                    <Route
                        path="/login"
                        element={
                            <UserLayout>
                                <LoginPage />
                            </UserLayout>
                        }
                    />
                    <Route
                        path="/register"
                        element={
                            <UserLayout>
                                <RegisterPage />
                            </UserLayout>
                        }
                    />
                    <Route
                        path="/comics"
                        element={
                            <UserLayout>
                                <ComicsPage />
                            </UserLayout>
                        }
                    />
                    <Route
                        path="/comics/:id"
                        element={
                            <UserLayout>
                                <ComicDetailPage />
                            </UserLayout>
                        }
                    />
                    <Route
                        path="/comics/:id/read"
                        element={
                            <UserLayout hideNav>
                                <ComicReaderPage />
                            </UserLayout>
                        }
                    />

                    {/* Protected User Routes */}
                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute>
                                <UserLayout>
                                    <ProfilePage />
                                </UserLayout>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/payments"
                        element={
                            <ProtectedRoute>
                                <UserLayout>
                                    <PaymentHistoryPage />
                                </UserLayout>
                            </ProtectedRoute>
                        }
                    />

                    {/* Admin Routes */}
                    <Route path="/admin/login" element={<AdminLoginPage />} />
                    <Route
                        path="/admin/dashboard"
                        element={
                            <AdminRoute>
                                <AdminDashboard />
                            </AdminRoute>
                        }
                    />
                    <Route
                        path="/admin/comics"
                        element={
                            <AdminRoute>
                                <ComicManagement />
                            </AdminRoute>
                        }
                    />
                    <Route
                        path="/admin/comics/new"
                        element={
                            <AdminRoute>
                                <AddComicPage />
                            </AdminRoute>
                        }
                    />
                    <Route
                        path="/admin/users"
                        element={
                            <AdminRoute>
                                <UserManagement />
                            </AdminRoute>
                        }
                    />
                    <Route
                        path="/admin/purchases"
                        element={
                            <AdminRoute>
                                <PurchaseManagement />
                            </AdminRoute>
                        }
                    />

                    {/* Fallback Route */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </Router>
        </AuthProvider>
    );
}

export default App;
