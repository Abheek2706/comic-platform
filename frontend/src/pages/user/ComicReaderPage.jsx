/**
 * Comic Reader Page
 * Displays comic pages with access control
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiX, FiLock, FiMaximize, FiMinimize } from 'react-icons/fi';
import { comicsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Loading from '../../components/common/Loading';
import toast from 'react-hot-toast';
import './ComicReaderPage.css';

const ComicReaderPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const [comicData, setComicData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(0);
    const [fullscreen, setFullscreen] = useState(false);

    useEffect(() => {
        fetchComicPages();
    }, [id]);

    const fetchComicPages = async () => {
        try {
            const response = await comicsAPI.read(id);
            if (response.data.success) {
                setComicData(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching comic:', error);
            toast.error('Failed to load comic');
        } finally {
            setLoading(false);
        }
    };

    const handlePrevPage = () => {
        if (currentPage > 0) {
            setCurrentPage(currentPage - 1);
        }
    };

    const handleNextPage = () => {
        if (currentPage < comicData.pages.length - 1) {
            setCurrentPage(currentPage + 1);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'ArrowLeft') handlePrevPage();
        if (e.key === 'ArrowRight') handleNextPage();
        if (e.key === 'Escape') setFullscreen(false);
    };

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [currentPage, comicData]);

    const toggleFullscreen = () => {
        if (!fullscreen) {
            document.documentElement.requestFullscreen?.();
        } else {
            document.exitFullscreen?.();
        }
        setFullscreen(!fullscreen);
    };

    if (loading) {
        return <Loading message="Loading comic..." />;
    }

    if (!comicData) {
        return (
            <div className="reader-error">
                <h2>Failed to load comic</h2>
                <button onClick={() => navigate('/comics')} className="btn btn-primary">
                    Browse Comics
                </button>
            </div>
        );
    }

    const { comic, pages, access } = comicData;
    const isLastAccessiblePage = !access.hasFullAccess && currentPage === pages.length - 1;

    return (
        <div className={`comic-reader ${fullscreen ? 'fullscreen' : ''}`}>
            {/* Header */}
            <header className="reader-header">
                <button onClick={() => navigate(-1)} className="reader-btn">
                    <FiX />
                </button>
                <div className="reader-title">
                    <h2>{comic.title}</h2>
                    <span className="page-indicator">
                        Page {currentPage + 1} of {access.hasFullAccess ? comic.totalPages : pages.length}
                    </span>
                </div>
                <button onClick={toggleFullscreen} className="reader-btn">
                    {fullscreen ? <FiMinimize /> : <FiMaximize />}
                </button>
            </header>

            {/* Page Viewer */}
            <div className="reader-content">
                {/* Navigation Left */}
                <button
                    className="nav-btn prev"
                    onClick={handlePrevPage}
                    disabled={currentPage === 0}
                >
                    <FiArrowLeft />
                </button>

                {/* Current Page */}
                <div className="page-container">
                    <img
                        src={pages[currentPage]}
                        alt={`Page ${currentPage + 1}`}
                        className="page-image"
                    />

                    {/* Lock Overlay for last preview page */}
                    {isLastAccessiblePage && (
                        <div className="lock-overlay">
                            <div className="lock-content">
                                <FiLock className="lock-icon" />
                                <h3>Preview Ended</h3>
                                <p>
                                    You've reached the end of the preview.
                                    {access.totalPages - pages.length} more pages are available.
                                </p>
                                <button
                                    onClick={() => navigate(`/comics/${id}`)}
                                    className="btn btn-primary"
                                >
                                    Unlock Full Comic
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Navigation Right */}
                <button
                    className="nav-btn next"
                    onClick={handleNextPage}
                    disabled={currentPage === pages.length - 1}
                >
                    <FiArrowRight />
                </button>
            </div>

            {/* Footer - Page Thumbnails */}
            <footer className="reader-footer">
                <div className="page-thumbnails">
                    {pages.map((page, index) => (
                        <button
                            key={index}
                            className={`thumbnail ${index === currentPage ? 'active' : ''}`}
                            onClick={() => setCurrentPage(index)}
                        >
                            <img src={page} alt={`Thumbnail ${index + 1}`} />
                            <span className="thumb-number">{index + 1}</span>
                        </button>
                    ))}

                    {/* Locked pages indicator */}
                    {!access.hasFullAccess && access.totalPages > pages.length && (
                        <div className="locked-pages">
                            <FiLock />
                            <span>+{access.totalPages - pages.length}</span>
                        </div>
                    )}
                </div>
            </footer>

            {/* Access Info Banner */}
            {!access.hasFullAccess && (
                <div className="access-banner">
                    <FiLock />
                    <span>Preview Mode - {pages.length} of {access.totalPages} pages</span>
                    <button
                        onClick={() => navigate(`/comics/${id}`)}
                        className="btn btn-primary btn-sm"
                    >
                        Get Full Access
                    </button>
                </div>
            )}
        </div>
    );
};

export default ComicReaderPage;
