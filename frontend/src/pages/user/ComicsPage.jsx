/**
 * Comics List Page
 * Browse all available comics with filtering
 */

import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch, FiFilter } from 'react-icons/fi';
import { comicsAPI } from '../../services/api';
import ComicCard from '../../components/common/ComicCard';
import Loading from '../../components/common/Loading';
import './ComicsPage.css';

const GENRES = [
    'All',
    'Action',
    'Adventure',
    'Comedy',
    'Drama',
    'Fantasy',
    'Horror',
    'Mystery',
    'Romance',
    'Sci-Fi',
    'Superhero',
    'Thriller',
];

const ComicsPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [comics, setComics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({
        page: 1,
        pages: 1,
        total: 0,
    });

    const [filters, setFilters] = useState({
        search: searchParams.get('search') || '',
        genre: searchParams.get('genre') || 'All',
        sort: searchParams.get('sort') || 'newest',
    });

    useEffect(() => {
        fetchComics();
    }, [filters, pagination.page]);

    const fetchComics = async () => {
        setLoading(true);
        try {
            const params = {
                page: pagination.page,
                limit: 12,
            };

            if (filters.search) params.search = filters.search;
            if (filters.genre !== 'All') params.genre = filters.genre;
            if (filters.sort === 'popular') params.sort = 'popular';
            if (filters.sort === 'rating') params.sort = 'rating';

            const response = await comicsAPI.getAll(params);

            if (response.data.success) {
                setComics(response.data.data.comics);
                setPagination(prev => ({
                    ...prev,
                    ...response.data.data.pagination,
                }));
            }
        } catch (error) {
            console.error('Error fetching comics:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
        setPagination(prev => ({ ...prev, page: 1 }));

        // Update URL params
        const newParams = new URLSearchParams(searchParams);
        if (value && value !== 'All') {
            newParams.set(key, value);
        } else {
            newParams.delete(key);
        }
        setSearchParams(newParams);
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchComics();
    };

    return (
        <div className="comics-page">
            <div className="container">
                {/* Header */}
                <div className="page-header">
                    <h1>Browse Comics</h1>
                    <p>Explore our collection of {pagination.total}+ comics</p>
                </div>

                {/* Filters */}
                <div className="filters-bar">
                    {/* Search */}
                    <form onSubmit={handleSearch} className="search-form">
                        <FiSearch className="search-icon" />
                        <input
                            type="text"
                            placeholder="Search comics..."
                            value={filters.search}
                            onChange={(e) => handleFilterChange('search', e.target.value)}
                            className="search-input"
                        />
                    </form>

                    {/* Genre Filter */}
                    <div className="filter-group">
                        <FiFilter className="filter-icon" />
                        <select
                            value={filters.genre}
                            onChange={(e) => handleFilterChange('genre', e.target.value)}
                            className="filter-select"
                        >
                            {GENRES.map((genre) => (
                                <option key={genre} value={genre}>
                                    {genre}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Sort */}
                    <select
                        value={filters.sort}
                        onChange={(e) => handleFilterChange('sort', e.target.value)}
                        className="filter-select"
                    >
                        <option value="newest">Newest First</option>
                        <option value="popular">Most Popular</option>
                        <option value="rating">Highest Rated</option>
                    </select>
                </div>

                {/* Comics Grid */}
                {loading ? (
                    <Loading message="Loading comics..." />
                ) : comics.length === 0 ? (
                    <div className="no-results">
                        <h3>No comics found</h3>
                        <p>Try adjusting your filters or search terms</p>
                    </div>
                ) : (
                    <>
                        <div className="comics-grid">
                            {comics.map((comic) => (
                                <ComicCard key={comic._id} comic={comic} />
                            ))}
                        </div>

                        {/* Pagination */}
                        {pagination.pages > 1 && (
                            <div className="pagination">
                                <button
                                    className="btn btn-secondary btn-sm"
                                    onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
                                    disabled={pagination.page === 1}
                                >
                                    Previous
                                </button>
                                <span className="page-info">
                                    Page {pagination.page} of {pagination.pages}
                                </span>
                                <button
                                    className="btn btn-secondary btn-sm"
                                    onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
                                    disabled={pagination.page === pagination.pages}
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default ComicsPage;
