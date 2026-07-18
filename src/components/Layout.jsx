import { NavLink, Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, ChartPieSlice, Users, Fire } from '@phosphor-icons/react';
import { clubData } from '../data/books';

const NavItem = ({ to, icon: Icon, label }) => (
    <NavLink
        to={to}
        className={({ isActive }) =>
            `relative flex items-center gap-2 px-4 py-2 rounded-full transition-colors duration-300 ${isActive ? '' : 'hover:bg-bgl-green/10'}`
        }
    >
        {({ isActive }) => (
            <>
                {isActive && (
                    <motion.span
                        layoutId="nav-active-pill"
                        className="absolute inset-0 bg-bgl-green rounded-full"
                        transition={{ type: 'spring', duration: 0.5, bounce: 0.15 }}
                    />
                )}
                <span className={`relative z-10 flex items-center gap-2 transition-colors duration-300 ${isActive ? 'text-bgl-cream' : 'text-bgl-muted'}`}>
                    <Icon weight="bold" />
                    <span className="font-semibold text-sm hidden sm:block">{label}</span>
                </span>
            </>
        )}
    </NavLink>
);

export default function Layout() {
    return (
        <div className="min-h-[100dvh] flex flex-col pt-24 pb-12 px-4 sm:px-8 max-w-[1400px] mx-auto relative overflow-x-clip">

            {/* Floating Navigation */}
            <nav aria-label="Primary" className="fixed top-6 left-1/2 -translate-x-1/2 z-50">
                <div className="liquid-glass flex items-center p-2 rounded-full gap-2 whitespace-nowrap">
                    <NavItem to="/" icon={Fire} label="Home" />
                    <NavItem to="/books" icon={BookOpen} label="Books" />
                    <NavItem to="/stats" icon={ChartPieSlice} label="Stats" />
                    <NavItem to="/members" icon={Users} label="Members" />
                </div>
            </nav>

            {/* Main Content Area */}
            <main className="flex-1 w-full flex flex-col items-center">
                <Outlet />
            </main>

            {/* Footer */}
            <footer className="mt-24 text-center text-bgl-muted/60 text-sm">
                <p className="font-semibold text-bgl-green">Boulder Gets Lit &copy; {new Date().getFullYear()}</p>
                <p className="mt-1">{clubData.books.length} books. {clubData.members.length} readers. Zero consensus.</p>
                <p className="mt-6 text-bgl-muted/70">
                    Built by <span className="font-semibold text-bgl-green">Thomas Sloan</span>
                    <span className="mx-2 text-bgl-muted/40">|</span>
                    <a
                        href="https://www.linkedin.com/in/sloanthomas/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-bgl-muted hover:text-bgl-orange transition-colors duration-300"
                    >
                        LinkedIn
                    </a>
                    <span className="mx-2 text-bgl-muted/40">|</span>
                    <a
                        href="https://sloanthomas.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-bgl-muted hover:text-bgl-orange transition-colors duration-300"
                    >
                        Website
                    </a>
                </p>
            </footer>
        </div>
    );
}
