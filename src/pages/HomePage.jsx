import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API } from '../App';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Play, Search, Lock, Menu, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import convertToDirectUrl from '../lib/convert';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import getShortAlt from "@/lib/fallback";
import { slugify } from "@/lib/utils";

const CACHE_VERSION = "v2";
const CACHE_PREFIX = `flixport_catalog_cache_${CACHE_VERSION}_`;
const CACHE_TTL_MS = 5 * 60 * 1000;
const HomePage = () => {
  const navigate = useNavigate();
  const [content, setContent] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 12;

  // Refs for scrolling
  const contentRef = useRef(null);

  useEffect(() => {
    try {
      const oldCacheKeys = [];
      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        if (
          key &&
          (key === 'flixport_catalog_cache' ||
            (key.startsWith('flixport_catalog_cache_') && !key.startsWith(CACHE_PREFIX)))
        ) {
          oldCacheKeys.push(key);
        }
      }
      oldCacheKeys.forEach((key) => localStorage.removeItem(key));
    } catch (error) {
      console.warn('Old catalog cache could not be cleared:', error);
    }
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery.trim());
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchQuery]);

  useEffect(() => {
    const controller = new AbortController();
    const cacheKey = `${CACHE_PREFIX}${currentPage}_${encodeURIComponent(debouncedSearchQuery.toLowerCase())}`;
    let cachedPage = null;

    try {
      const cachedValue = localStorage.getItem(cacheKey);
      if (cachedValue) {
        const parsed = JSON.parse(cachedValue);
        const isFresh = Date.now() - parsed.cachedAt < CACHE_TTL_MS;
        const hasValidData = Array.isArray(parsed.items) && Number.isInteger(parsed.total);
        if (isFresh && hasValidData) {
          cachedPage = parsed;
        } else {
          localStorage.removeItem(cacheKey);
        }
      }
    } catch (error) {
      console.warn('Catalog cache could not be read:', error);
      try {
        localStorage.removeItem(cacheKey);
      } catch (removeError) {
        console.warn('Invalid catalog cache could not be removed:', removeError);
      }
    }

    setLoading(true);
    if (cachedPage) {
      setContent(cachedPage.items);
      setTotalItems(cachedPage.total);
    }
    setErrorMessage('');

    axios.get(`${API}/catalog`, {
      params: {
        page: currentPage,
        limit: ITEMS_PER_PAGE,
        ...(debouncedSearchQuery ? { search: debouncedSearchQuery } : {}),
      },
      signal: controller.signal,
    }).then(({ data }) => {
      if (controller.signal.aborted) return;
      if (
        !data ||
        !Array.isArray(data.items) ||
        !Number.isInteger(data.total) ||
        data.total < 0 ||
        data.page !== currentPage ||
        !Number.isInteger(data.total_pages)
      ) {
        throw new Error('Catalog API returned an invalid response');
      }

      setContent(data.items);
      setTotalItems(data.total);
      setLoading(false);

      try {
        const oldCacheKeys = [];
        for (let index = 0; index < localStorage.length; index += 1) {
          const key = localStorage.key(index);
          if (key && key.startsWith(CACHE_PREFIX) && key !== cacheKey) {
            oldCacheKeys.push(key);
          }
        }
        oldCacheKeys.forEach((key) => localStorage.removeItem(key));
        localStorage.setItem(cacheKey, JSON.stringify({
          cachedAt: Date.now(),
          items: data.items,
          total: data.total,
        }));
      } catch (error) {
        console.warn('Catalog response could not be cached:', error);
      }
    }).catch((error) => {
      if (controller.signal.aborted) return;

      console.error('Error fetching catalog:', error);
      setErrorMessage('Could not refresh the catalog. Please try again.');
      setLoading(false);
      toast.error('Failed to load content');
    });

    return () => controller.abort();
  }, [currentPage, debouncedSearchQuery, retryCount]);

  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

  useEffect(() => {
    if (loading) return;
    if (totalPages === 0 && currentPage !== 1) {
      setCurrentPage(1);
    } else if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, loading, totalPages]);

  // Helper to render pagination items
  const renderPaginationItems = (currentPage, totalPages, setPage, scrollRef) => {
    const items = [];
    
    const addPage = (pageNumber) => {
      items.push(
        <PaginationItem key={pageNumber}>
          <PaginationLink 
            onClick={() => {
              setPage(pageNumber);
              if (scrollRef && scrollRef.current) {
                scrollRef.current.scrollIntoView({ behavior: 'smooth' });
              }
            }} 
            isActive={currentPage === pageNumber}
            className="cursor-pointer hover:bg-[#e50914] hover:text-white transition-colors border-gray-700"
          >
            {pageNumber}
          </PaginationLink>
        </PaginationItem>
      );
    };

    const addEllipsis = (key) => {
      items.push(
        <PaginationItem key={`ellipsis-${key}`}>
          <PaginationEllipsis />
        </PaginationItem>
      );
    };

    if (totalPages <= 4) {
      for (let i = 1; i <= totalPages; i++) {
        addPage(i);
      }
    } else {
      let start = Math.max(1, currentPage - 1);
      let end = Math.min(totalPages, currentPage + 1);
      
      // Ensure we show at least 3 pages if we are at the very beginning
      if (currentPage === 1 && totalPages >= 3) {
        end = 3;
      }

      for (let i = start; i <= end; i++) {
        addPage(i);
      }

      if (end < totalPages) {
        if (end < totalPages - 1) {
          addEllipsis('end');
        }
        addPage(totalPages);
      }
    }
    
    return items;
  };

  // Skeleton loader component
  const SkeletonCard = () => (
    <div className="rounded-lg border border-gray-800/70 bg-[#111111]">
      <div className="aspect-[2/3] overflow-hidden rounded-t-lg bg-gray-900">
        <div className="h-full w-full animate-pulse bg-gradient-to-br from-gray-800 via-gray-700/70 to-gray-900" />
      </div>
      <div className="space-y-2 p-2 sm:p-3" aria-hidden="true">
        <div className="h-3 w-3/4 animate-pulse rounded bg-gray-700/80 sm:h-4"></div>
        <div className="h-2 w-full animate-pulse rounded bg-gray-800 sm:h-3"></div>
        <div className="h-2 w-2/3 animate-pulse rounded bg-gray-800 sm:h-3"></div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-[#0a0a0a] to-black overflow-x-hidden flex flex-col">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 bg-gradient-to-b from-black via-gray-950 to-black">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 sm:py-4">
          <div className="flex items-center justify-between">
            <h1 
              className="text-xl xs:text-2xl sm:text-3xl font-bold text-[#e50914] cursor-pointer hover:opacity-80 transition-opacity truncate"
              onClick={() => navigate('/')}
              style={{ fontFamily: 'Space Grotesk, sans-serif' }}
            >
              FlixPort
            </h1>
            
            {/* Desktop Admin Button */}
            <Button
              data-testid="admin-login-btn"
              onClick={() => navigate('/admin')}
              variant="outline"
              className="hidden sm:flex border-[#e50914] text-[#e50914] hover:bg-[#e50914] hover:text-white text-xs sm:text-sm"
            >
              <Lock className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
              Admin
            </Button>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              className="sm:hidden text-[#e50914] h-8 w-8 p-0"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </Button>
          </div>

          {/* Mobile Dropdown Menu */}
          {mobileMenuOpen && (
            <div className="sm:hidden mt-2 p-2 pt-7 pb-5 border-t border-gray-700 animate-in slide-in-from-top-2 duration-200" style={{height:80}}>
              <Button
                onClick={() => {
                  navigate('/admin');
                  setMobileMenuOpen(false);
                }}
                variant="outline"
                className="w-full justify-center border-[#e50914] text-[#e50914] hover:bg-[#e50914] hover:text-white text-xs"
              >
                <Lock className="mr-2 h-3 w-3" />
                Admin
              </Button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content - Added flex-grow to push footer down */}
      <main className="flex-grow pt-16 xs:pt-20 sm:pt-24">
        <div className="max-w-7xl mx-auto px-2 xs:px-3 sm:px-6 lg:px-8 pb-4 sm:pb-6">
          {/* Hero Section */}
          <div className="text-center mb-6 sm:mb-12">
            <h2 
              className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-2 sm:mb-4 px-1 break-words"
              style={{ fontFamily: 'Space Grotesk, sans-serif' }}
            >
              Unlimited <br className="hidden xs:hidden sm:hidden" /> 
              Entertainment
            </h2>
            <p className="text-xs xs:text-sm sm:text-base md:text-lg text-gray-400 px-2 break-words">
              A world of movies and shows. Just a click away.
            </p>
          </div>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-6 sm:mb-12 px-1 xs:px-2 sm:px-0">
            <div className="relative">
              <Search className="absolute left-2 xs:left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-3 w-3 xs:h-4 xs:w-4 sm:h-5 sm:w-5" />
              <Input
                data-testid="search-input"
                type="text"
                placeholder="Search..."
                maxLength={100}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-7 xs:pl-9 sm:pl-12 py-3 xs:py-4 sm:py-6 bg-[#1a1a1a] border-gray-700 text-white placeholder-gray-500 focus:border-[#e50914] text-xs xs:text-sm sm:text-base"
              />
            </div>
          </div>

          {/* Combined Content Section */}
          <div className="space-y-4 sm:space-y-8" ref={contentRef} aria-busy={loading}>
            <div className="px-1 xs:px-2 sm:px-0">
              <div className="flex items-center justify-between gap-3 mb-3 sm:mb-6">
                <h3 className="text-lg xs:text-xl sm:text-2xl font-semibold break-words">
                  Browse All
                </h3>
                {loading && content.length > 0 && (
                  <span role="status" className="flex items-center gap-2 text-xs text-gray-500 sm:text-sm">
                    <span className="h-3 w-3 animate-spin rounded-full border-2 border-gray-700 border-t-[#e50914]" />
                    Updating catalog
                  </span>
                )}
              </div>
            </div>
            
            {errorMessage && (
              <div role="alert" className="flex flex-col sm:flex-row items-center justify-center gap-3 text-center py-4">
                <p className="text-amber-400 text-xs xs:text-sm sm:text-base">{errorMessage}</p>
                <Button
                  onClick={() => setRetryCount((count) => count + 1)}
                  variant="outline"
                  className="border-gray-700 text-white hover:bg-white hover:text-black"
                >
                  Retry
                </Button>
              </div>
            )}

            {content.length === 0 && loading ? (
              <div
                data-testid="catalog-loading-skeleton"
                role="status"
                aria-label="Loading catalog"
                className="grid grid-cols-2 xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-4 gap-5 xs:gap-3 sm:gap-5 px-1 xs:px-2 sm:px-0"
              >
                {Array.from({ length: ITEMS_PER_PAGE }, (_, index) => (
                  <SkeletonCard key={index} />
                ))}
              </div>
            ) : content.length === 0 ? (
              <div className="text-center py-8 sm:py-20">
                <p className="text-gray-400 text-xs xs:text-sm sm:text-base md:text-lg">
                  {errorMessage
                    ? 'Catalog is unavailable right now.'
                    : searchQuery
                      ? 'No content found'
                      : 'No content available'}
                </p>
              </div>
            ) : (
              <div className="space-y-6 sm:space-y-8">
                <div className="grid grid-cols-2 xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-4 gap-5 xs:gap-3 sm:gap-5 px-1 xs:px-2 sm:px-0">
                  {content.map((item) => {
                    const isShow = item.contentType === 'show';
                    const title = isShow ? item.name : item.title;
                    const imageUrl = isShow ? item.poster_url : (item.poster_url || item.thumbnail_url);
                    const navRoute = isShow ? `/show/${slugify(title)}` : `/movie/${slugify(title)}`;

                    return (
                      <div
                        key={`${item.contentType}-${item.id}`}
                        data-testid={`${item.contentType}-card-${item.id}`}
                        onClick={() => navigate(navRoute)}
                        className="animated-border-wrapper group cursor-pointer transition-transform hover:scale-105 duration-200"
                      >
                        <div className="animated-border-content flex flex-col h-full bg-[#1a1a1a]">
                          <div className="relative aspect-[2/3] overflow-hidden">
                            {imageUrl ? (
                              <img
                                src={convertToDirectUrl(imageUrl)}
                                alt={getShortAlt(title)}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                loading="lazy"
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                                <Play className="w-6 h-6 xs:w-8 xs:h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-[#e50914]" />
                              </div>
                            )}
                            
                            {/* Type Badge */}
                            <div className="absolute top-2 right-2 bg-black/80 text-white text-[8px] xs:text-[10px] sm:text-xs px-2 py-0.5 rounded shadow z-10 backdrop-blur-sm border border-white/20 uppercase tracking-wider font-semibold">
                              {item.contentType}
                            </div>

                            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                          </div>
                          <div className="p-1.5 xs:p-2 sm:p-3 flex-grow">
                            <h4 className="font-semibold text-[10px] xs:text-xs sm:text-sm truncate" title={title}>
                              {title}
                            </h4>
                            {item.description && (
                              <p className="text-[8px] xs:text-[10px] sm:text-xs text-gray-400 mt-0.5 xs:mt-1 line-clamp-2 break-words">
                                {item.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Unified Pagination */}
                {totalPages > 1 && (
                  <Pagination className="mt-4 sm:mt-8">
                    <PaginationContent className="flex-wrap justify-center">
                      <PaginationItem>
                        <PaginationPrevious 
                          onClick={() => {
                            setCurrentPage(prev => Math.max(1, prev - 1));
                            if (contentRef.current) contentRef.current.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer hover:bg-[#e50914] transition-colors"}
                        />
                      </PaginationItem>
                      
                      {renderPaginationItems(currentPage, totalPages, setCurrentPage, contentRef)}
                      
                      <PaginationItem>
                        <PaginationNext 
                          onClick={() => {
                            setCurrentPage(prev => Math.min(totalPages, prev + 1));
                            if (contentRef.current) contentRef.current.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer hover:bg-[#e50914] transition-colors"}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Custom CSS */}
      <style jsx>{`
        /* The New Animated Border CSS */
        .animated-border-wrapper {
          position: relative;
          overflow: hidden;
          border-radius: 0.5rem; /* Matches Tailwind's rounded-lg */
          padding: 2px; /* This controls the thickness of the glowing border */
          background: linear-gradient(to right, #ff3333, #e50914, #8b0000); /* Theme gradient: Light Red -> Brand Red -> Dark Red */
        }
        
        
        
        .animated-border-content {
          position: relative;
          z-index: 1;
          border-radius: 0.4rem; /* Slightly smaller than outer border */
          overflow: hidden;
        }

        @keyframes border-spin {
          0% {
            transform: translate(-50%, -50%) rotate(0deg);
          }
          100% {
            transform: translate(-50%, -50%) rotate(360deg);
          }
        }

        /* Existing CSS */
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
        .animate-pulse {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        
        @media (min-width: 480px) {
          .xs\\:text-2xl { font-size: 1.5rem; }
          .xs\\:text-3xl { font-size: 1.875rem; }
          .xs\\:text-sm { font-size: 0.875rem; }
          .xs\\:text-base { font-size: 1rem; }
        }
        
        .break-words {
          word-wrap: break-word;
          word-break: break-word;
          hyphens: auto;
        }
        
        .overflow-x-hidden {
          overflow-x: hidden;
        }
      `}</style>
    </div>
  );
};

export default HomePage;