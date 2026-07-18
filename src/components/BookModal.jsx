import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, CalendarBlank, MapPin, User, Tag } from '@phosphor-icons/react';
import { getAvgRating, getBookTurnout } from '../data/books';
import { fetchCover } from '../utils/fetchCover';
import { clubData } from '../data/books';
import { useModalA11y } from '../utils/useModalA11y';

export default function BookModal({ book, onClose }) {
    const [coverUrl, setCoverUrl] = useState(null);
    const [showAllRatings, setShowAllRatings] = useState(false);
    const dialogRef = useModalA11y(onClose);

    useEffect(() => {
        if (!book) return;
        let mounted = true;
        fetchCover(book.title, book.author).then(url => {
            if (mounted) setCoverUrl(url);
        });
        return () => { mounted = false; };
    }, [book]);

    if (!book) return null;

    const avgRating = getAvgRating(book);
    const turnout = getBookTurnout(book);

    // "Vibe descriptor"
    let vibe = "Needs Ratings";
    if (avgRating !== null) {
        if (avgRating >= 8.0) vibe = "Universally Adored 🔥";
        else if (avgRating >= 7.0) vibe = "Solid Read 👍";
        else if (avgRating >= 6.0) vibe = "Mixed Bag 🤷";
        else vibe = "We Endured It 💀";
    }

    // individual ratings sorted highest to lowest
    const sortedRatings = Object.entries(book.ratings)
        .filter(([, val]) => typeof val === 'number')
        .sort((a, b) => b[1] - a[1]);

    const highestRater = sortedRatings.length > 0 ? sortedRatings[0] : null;
    const lowestRater = sortedRatings.length > 0 ? sortedRatings[sortedRatings.length - 1] : null;

    // Find member info to get proper capitalization
    const getMemberName = (id) => {
        const act = clubData.members.find(m => m.id === id);
        if (act) return act.name;
        const alm = clubData.alumni.find(m => m.id === id);
        return alm ? alm.name : id;
    };

    const formattedDate = new Date(book.meetingDate).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' });

    return (
        <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 md:p-12 overflow-y-auto bg-bgl-green/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
        >
            <motion.div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-label={`${book.title} by ${book.author}`}
                tabIndex={-1}
                className="relative w-full max-w-4xl bg-bgl-cream rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row my-auto outline-none"
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                onClick={e => e.stopPropagation()}
            >
                <button
                    onClick={onClose}
                    aria-label="Close"
                    data-autofocus
                    className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center rounded-full bg-white/50 backdrop-blur border border-bgl-muted/20 text-bgl-green hover:bg-white transition-colors cursor-pointer"
                >
                    <X weight="bold" size={20} />
                </button>

                {/* Hero Left (Cover + Vibe) */}
                <div className="w-full md:w-2/5 relative bg-bgl-green p-6 lg:p-10 flex flex-col items-center justify-center">
                    <div className="w-full max-w-[240px] aspect-[2/3] rounded-xl overflow-hidden shadow-2xl bg-bgl-muted/20 mb-8 border border-white/10 shrink-0 relative">
                        {coverUrl ? (
                            <img src={coverUrl} alt="Cover" className="w-full h-full object-cover" />
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center p-4 text-center">
                                <span className="font-display text-2xl text-white">{book.title}</span>
                            </div>
                        )}
                    </div>
                    <div className="text-center w-full">
                        <h4 className="text-bgl-orange font-semibold text-sm tracking-wider uppercase mb-2">The Vibe</h4>
                        <p className="text-white text-xl md:text-2xl font-display">{vibe}</p>
                    </div>
                </div>

                {/* Info Right */}
                <div className="w-full md:w-3/5 p-6 lg:p-10 flex flex-col items-start bg-white max-h-[85vh] overflow-y-auto overscroll-contain">
                    {book.nickname && (
                        <span className="inline-block px-3 py-1 bg-bgl-orange/10 text-bgl-orange text-xs font-bold uppercase tracking-wider rounded-md mb-4">
                            "{book.nickname}"
                        </span>
                    )}
                    <h2 className="font-display text-xl sm:text-3xl md:text-4xl lg:text-5xl text-bgl-green leading-none mb-2">
                        {book.title}
                    </h2>
                    <h3 className="text-lg md:text-xl lg:text-2xl text-bgl-muted mb-8">
                        by {book.author}
                    </h3>

                    {/* Quick Info */}
                    <div className="grid grid-cols-2 gap-4 w-full mb-8">
                        <div className="flex flex-col gap-1 p-4 rounded-xl bg-bgl-cream border border-bgl-muted/10">
                            <span className="text-[10px] md:text-xs text-bgl-muted uppercase font-bold flex items-center gap-1"><CalendarBlank /> Date</span>
                            <span className="text-bgl-green font-medium text-sm md:text-base">{formattedDate}</span>
                        </div>
                        <div className="flex flex-col gap-1 p-4 rounded-xl bg-bgl-cream border border-bgl-muted/10">
                            <span className="text-[10px] md:text-xs text-bgl-muted uppercase font-bold flex items-center gap-1"><User /> Host</span>
                            <span className="text-bgl-green font-medium text-sm md:text-base">{book.host}</span>
                        </div>
                        <div className="flex flex-col gap-1 p-4 rounded-xl bg-bgl-cream border border-bgl-muted/10">
                            <span className="text-[10px] md:text-xs text-bgl-muted uppercase font-bold flex items-center gap-1"><MapPin /> Location</span>
                            <span className="text-bgl-green font-medium text-sm md:text-base line-clamp-1" title={book.location}>{book.location}</span>
                        </div>
                        <div className="flex flex-col gap-1 p-4 rounded-xl bg-bgl-cream border border-bgl-muted/10">
                            <span className="text-[10px] md:text-xs text-bgl-muted uppercase font-bold flex items-center gap-1"><Tag /> Genre</span>
                            <span className="text-bgl-green font-medium text-sm md:text-base">{book.genre}</span>
                        </div>
                    </div>

                    {/* Ratings Section */}
                    <div className="w-full border-t border-bgl-muted/10 pt-8 mt-auto">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-end gap-3">
                                <span className="text-5xl md:text-6xl font-display text-bgl-green leading-none">{avgRating ? avgRating.toFixed(2) : '-'}</span>
                                <span className="text-bgl-muted mb-1">/ 10 club avg</span>
                            </div>
                            <button
                                onClick={() => setShowAllRatings(!showAllRatings)}
                                className="text-sm font-semibold text-bgl-orange hover:underline cursor-pointer"
                            >
                                {showAllRatings ? 'Hide Breakdown' : 'See All Ratings'}
                            </button>
                        </div>

                        {showAllRatings ? (
                            <motion.div
                                className="space-y-3 mb-6 p-4 rounded-xl bg-bgl-cream"
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                            >
                                {sortedRatings.map(([rId, rVal], i) => {
                                    const barColor = rVal >= 8 ? '#2C4B3B' : rVal >= 6.5 ? '#8BAD98' : '#DE6C4A';
                                    return (
                                        <div key={rId} className="flex items-center gap-3">
                                            <span className="w-16 text-sm font-medium text-bgl-green text-right truncate">{getMemberName(rId)}</span>
                                            <div className="flex-1 h-3 md:h-4 bg-bgl-muted/10 rounded-full overflow-hidden">
                                                <motion.div
                                                    className="h-full rounded-full"
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${(rVal / 10) * 100}%` }}
                                                    transition={{ duration: 0.5, delay: i * 0.03, ease: [0.22, 1, 0.36, 1] }}
                                                    style={{ backgroundColor: barColor }}
                                                />
                                            </div>
                                            <span className="w-8 text-sm font-bold text-left" style={{ color: barColor }}>{rVal.toFixed(1)}</span>
                                        </div>
                                    );
                                })}
                            </motion.div>
                        ) : (
                            <div className="flex justify-between items-center mb-6 p-4 rounded-xl bg-bgl-cream border border-bgl-muted/10">
                                <div className="flex flex-col">
                                    <span className="text-[10px] md:text-xs text-bgl-muted uppercase font-bold">Highest 🏆</span>
                                    <span className="text-bgl-green font-medium text-sm md:text-base">{highestRater ? `${getMemberName(highestRater[0])} (${highestRater[1]})` : '—'}</span>
                                </div>
                                <div className="h-8 w-px bg-bgl-muted/20 mx-2 md:mx-4" />
                                <div className="flex flex-col">
                                    <span className="text-[10px] md:text-xs text-bgl-muted uppercase font-bold">Lowest 🔪</span>
                                    <span className="text-bgl-green font-medium text-sm md:text-base">{lowestRater ? `${getMemberName(lowestRater[0])} (${lowestRater[1]})` : '—'}</span>
                                </div>
                            </div>
                        )}

                        <p className="text-xs text-bgl-muted text-center">
                            Turnout: {turnout.raters} of {turnout.eligible} who'd joined read it
                            <span className="text-bgl-muted/60"> ({Math.round(turnout.pct * 100)}%)</span>
                        </p>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
}
