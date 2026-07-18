import { useState, useEffect } from 'react';
import { Star, UsersThree, CalendarBlank, Tag, ArrowRight } from '@phosphor-icons/react';
import { getAvgRating, getBookTurnout } from '../data/books';
import { fetchCover } from '../utils/fetchCover';

export default function BookCard({ book, onClick }) {
    const [coverUrl, setCoverUrl] = useState(null);
    const [loading, setLoading] = useState(true);
    const [imgLoaded, setImgLoaded] = useState(false);

    const avgRating = getAvgRating(book);
    const turnout = getBookTurnout(book);

    const getRatingStyle = (rating) => {
        if (rating >= 8) return { bg: '#2C4B3B', color: '#ffffff', starColor: '#ffffff' };
        if (rating >= 6.5) return { bg: '#F8F6F0', color: '#2C4B3B', starColor: '#DE6C4A' };
        return { bg: '#DE6C4A', color: '#ffffff', starColor: '#ffffff' };
    };

    useEffect(() => {
        let mounted = true;
        (async () => {
            setLoading(true);
            const url = await fetchCover(book.title, book.author);
            if (mounted) {
                setCoverUrl(url);
                setLoading(false);
            }
        })();
        return () => { mounted = false; };
    }, [book.title, book.author]);

    // Format date: "Mar 2024"
    const dateObj = new Date(book.meetingDate);
    // Using UTC to avoid timezone off-by-one errors with basic strings
    const formattedDate = dateObj.toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', year: 'numeric' });

    return (
        <div
            onClick={onClick}
            role={onClick ? 'button' : undefined}
            tabIndex={onClick ? 0 : undefined}
            aria-label={onClick ? `${book.title} by ${book.author} — see details` : undefined}
            onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
            className={`group relative flex gap-4 bg-white rounded-2xl p-4 magnetic-shadow border border-bgl-muted/10 transition-transform duration-300 h-full ${onClick ? 'cursor-pointer hover:-translate-y-1 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bgl-orange' : ''}`}
        >
            {/* Cover Thumbnail */}
            <div className="relative w-20 sm:w-24 aspect-[2/3] rounded-lg overflow-hidden bg-bgl-cream border border-bgl-muted/5 shrink-0 self-start">
                {loading ? (
                    <div className="absolute inset-0 animate-pulse bg-bgl-muted/10" />
                ) : coverUrl ? (
                    <img
                        src={coverUrl}
                        alt={`Cover of ${book.title}`}
                        onLoad={() => setImgLoaded(true)}
                        className={`w-full h-full object-cover transition-[transform,opacity] duration-500 group-hover:scale-105 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
                        loading="lazy"
                    />
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center p-2 text-center bg-bgl-green text-bgl-cream">
                        <span className="font-display text-xs leading-tight line-clamp-4">{book.title}</span>
                    </div>
                )}
            </div>

            {/* Book Info */}
            <div className="flex flex-col flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="font-display text-xl leading-tight text-bgl-green line-clamp-2">
                        {book.title}
                    </h3>
                    {avgRating && (() => {
                        const s = getRatingStyle(avgRating);
                        return (
                            <span
                                className="px-2 py-0.5 rounded-full flex items-center gap-1 font-bold text-sm shrink-0"
                                style={{ backgroundColor: s.bg, color: s.color }}
                            >
                                <Star weight="fill" style={{ color: s.starColor }} />
                                {avgRating.toFixed(1)}
                            </span>
                        );
                    })()}
                </div>
                <p className="text-bgl-muted text-sm mb-3">by {book.author}</p>

                <div className="mt-auto flex flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-bgl-green bg-bgl-green/5 px-2 py-1 rounded-md">
                            <Tag weight="bold" /> {book.genre}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-bgl-muted bg-bgl-muted/5 px-2 py-1 rounded-md">
                            <CalendarBlank weight="bold" /> {formattedDate}
                        </span>
                    </div>
                    <div className="text-xs text-bgl-muted flex items-center gap-1 mt-1">
                        <UsersThree weight="fill" className="text-bgl-muted/60 text-lg" />
                        <span>{turnout.raters} of {turnout.eligible} read it</span>
                        {onClick && (
                            <ArrowRight size={11} weight="bold" className="ml-auto text-bgl-muted/30 group-hover:text-bgl-orange transition-colors duration-200" />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
