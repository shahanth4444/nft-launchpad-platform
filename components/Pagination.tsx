import Link from 'next/link';

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    basePath?: string;
}

export function Pagination({ currentPage, totalPages, basePath = '/blog' }: PaginationProps) {
    if (totalPages <= 1) return null;

    const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
    const showPages = pages.filter((page) => {
        return (
            page === 1 ||
            page === totalPages ||
            Math.abs(page - currentPage) <= 1
        );
    });

    return (
        <div data-testid="pagination" className="flex items-center justify-center gap-2 mt-12">
            {/* Previous Button */}
            {currentPage > 1 && (
                <Link
                    href={currentPage === 2 ? basePath : `${basePath}/${currentPage - 1}`}
                    data-testid="pagination-prev"
                    className="glow-card px-4 py-2 text-gray-600 dark:text-gray-400 font-medium hover:text-[var(--accent)]"
                >
                    Previous
                </Link>
            )}

            {/* Page Numbers */}
            {showPages.map((page, index) => {
                const prevPage = showPages[index - 1];
                const showEllipsis = prevPage && page - prevPage > 1;

                return (
                    <div key={page} className="flex items-center gap-2">
                        {showEllipsis && (
                            <span className="px-2 text-gray-400">...</span>
                        )}
                        <Link
                            href={page === 1 ? basePath : `${basePath}/${page}`}
                            data-testid={`pagination-page-${page}`}
                            className={`px-4 py-2 rounded-xl transition-all ${page === currentPage
                                    ? 'glow-button'
                                    : 'glow-card text-gray-600 dark:text-gray-400 hover:text-[var(--accent)]'
                                }`}
                        >
                            {page}
                        </Link>
                    </div>
                );
            })}

            {/* Next Button */}
            {currentPage < totalPages && (
                <Link
                    href={`${basePath}/${currentPage + 1}`}
                    data-testid="pagination-next"
                    className="glow-card px-4 py-2 text-gray-600 dark:text-gray-400 font-medium hover:text-[var(--accent)]"
                >
                    Next
                </Link>
            )}
        </div>
    );
}
