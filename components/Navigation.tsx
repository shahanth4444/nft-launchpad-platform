import Link from 'next/link';
import { ThemeToggle } from './ThemeToggle';

export function Navigation() {
    return (
        <nav className="sticky top-0 z-50 glass-nav">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-3 group">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 bg-gradient-to-br from-violet-500 to-purple-600 dark:from-emerald-400 dark:to-emerald-600 shadow-lg group-hover:shadow-[0_0_25px_var(--glow-color)]">
                            <span className="text-white dark:text-black font-bold text-xl">B</span>
                        </div>
                        <span className="text-xl font-bold text-gray-800 dark:text-white">
                            DevBlog
                        </span>
                    </Link>

                    {/* Navigation Links */}
                    <div className="flex items-center gap-6">
                        <Link
                            href="/"
                            className="glow-link"
                        >
                            Home
                        </Link>
                        <Link
                            href="/blog"
                            className="glow-link"
                        >
                            Blog
                        </Link>
                        <ThemeToggle />
                    </div>
                </div>
            </div>
        </nav>
    );
}
