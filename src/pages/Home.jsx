import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clubData } from '../data/books';
import { fetchCover } from '../utils/fetchCover';
import BookCard from '../components/BookCard';
import BookModal from '../components/BookModal';
import { ArrowRight, BookOpen, CalendarBlank, Star, Trophy } from '@phosphor-icons/react';

const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    show: (delay = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay, ease: [0.25, 1, 0.5, 1] } }),
};

export default function Home() {
    const [nextMeetingCover, setNextMeetingCover] = useState(null);
    const [selectedBook, setSelectedBook] = useState(null);

    // Compute Stats
    const totalBooks = clubData.books.length;

    const allRatings = clubData.books.flatMap(b => Object.values(b.ratings).filter(v => typeof v === 'number'));
    const allTimeAvg = (allRatings.reduce((a, b) => a + b, 0) / allRatings.length).toFixed(1);

    const genres = clubData.books.reduce((acc, b) => {
        acc[b.genre] = (acc[b.genre] || 0) + 1;
        return acc;
    }, {});
    const topGenre = Object.keys(genres).reduce((a, b) => genres[a] > genres[b] ? a : b);

    // Next Meeting Logic
    const nextMeeting = clubData.nextMeeting;
    useEffect(() => {
        if (!nextMeeting) return;
        let mounted = true;
        fetchCover(nextMeeting.title, nextMeeting.author).then(url => {
            if (mounted) setNextMeetingCover(url);
        });
        return () => { mounted = false; };
    }, [nextMeeting]);

    // Countdown derived at render — diff in exact days via UTC epoch matching
    let daysUntil = null;
    let isPast = false;
    if (nextMeeting) {
        const today = new Date();
        const meetingDateObj = new Date(nextMeeting.meetingDate + 'T00:00:00Z');
        const todayUTC = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
        const diffDays = Math.ceil((meetingDateObj - todayUTC) / (1000 * 60 * 60 * 24));
        if (diffDays <= 0) isPast = true;
        else daysUntil = diffDays;
    }

    // Recent reads
    const recentReads = [...clubData.books].sort((a, b) => new Date(b.meetingDate) - new Date(a.meetingDate)).slice(0, 4);

    return (
        <div className="w-full max-w-7xl mx-auto flex flex-col gap-16 md:gap-24">
            {/* Hero Section */}
            <section className="flex flex-col items-start mt-8 md:mt-16 w-full">
                <motion.h1
                    className="font-display text-4xl md:text-6xl lg:text-7xl text-bgl-green leading-none tracking-tight mb-6 sm:whitespace-nowrap"
                    variants={fadeUp} initial="hidden" animate="show" custom={0}
                >
                    Boulder Gets <span className="text-bgl-orange">Lit</span>
                </motion.h1>
                <motion.p
                    className="text-xl md:text-2xl text-bgl-muted max-w-2xl font-medium"
                    variants={fadeUp} initial="hidden" animate="show" custom={0.1}
                >
                    {totalBooks} books. {clubData.members.length} readers. Zero consensus.
                </motion.p>
            </section>

            {/* Stats Bar */}
            <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 w-full">
                <motion.div
                    className="relative bg-white p-8 rounded-3xl border border-bgl-muted/10 magnetic-shadow flex flex-col justify-end min-h-[160px]"
                    variants={fadeUp} initial="hidden" animate="show" custom={0.2}
                >
                    <BookOpen weight="fill" className="text-bgl-green text-2xl absolute top-6 right-6" />
                    <span className="text-5xl font-display text-bgl-green mb-2">{totalBooks}</span>
                    <span className="text-xs font-semibold text-bgl-muted uppercase tracking-wider">Books Read</span>
                </motion.div>
                <motion.div
                    className="relative bg-bgl-green p-8 rounded-3xl border border-white/10 magnetic-shadow flex flex-col justify-end min-h-[160px]"
                    variants={fadeUp} initial="hidden" animate="show" custom={0.3}
                >
                    <Star weight="fill" className="text-bgl-orange text-2xl absolute top-6 right-6" />
                    <span className="text-5xl font-display text-white mb-2">{allTimeAvg}</span>
                    <span className="text-xs font-semibold text-bgl-cream/70 uppercase tracking-wider">Club Average</span>
                </motion.div>
                <motion.div
                    className="relative bg-white p-8 rounded-3xl border border-bgl-muted/10 magnetic-shadow flex flex-col justify-end min-h-[160px]"
                    variants={fadeUp} initial="hidden" animate="show" custom={0.4}
                >
                    <Trophy weight="fill" className="text-bgl-orange text-2xl absolute top-6 right-6" />
                    <span className="text-3xl font-display text-bgl-green leading-none mb-2 line-clamp-2">{topGenre}</span>
                    <span className="text-xs font-semibold text-bgl-muted uppercase tracking-wider mt-auto">Top Genre</span>
                </motion.div>
            </section>

            {/* Next Meeting */}
            {nextMeeting && (
            <section className="w-full">

                {/* Next Meeting */}
                <div className="bg-bgl-cream rounded-[2.5rem] border border-bgl-muted/10 p-2 overflow-hidden flex flex-col sm:flex-row relative magnetic-shadow">
                    <div className="w-full sm:w-1/3 aspect-[2/3] sm:aspect-auto sm:h-auto rounded-[2rem] overflow-hidden bg-bgl-green relative shrink-0">
                        {nextMeetingCover ? (
                            <img src={nextMeetingCover} alt={`Cover for ${nextMeeting?.title}`} className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center p-6 text-center text-white font-display text-2xl bg-bgl-muted/20 animate-pulse">
                                {nextMeeting?.title}
                            </div>
                        )}
                    </div>
                    <div className="flex-1 p-8 md:p-12 flex flex-col justify-center">
                        <span className="inline-block px-4 py-1.5 bg-bgl-orange/10 text-bgl-orange text-xs font-bold uppercase tracking-wider rounded-lg mb-6 self-start">
                            Next Up
                        </span>
                        <h2 className="text-4xl md:text-6xl font-display text-bgl-green leading-none mb-3 line-clamp-2">
                            {nextMeeting?.title}
                        </h2>
                        <p className="text-xl text-bgl-muted mb-8">by {nextMeeting?.author}</p>

                        {isPast ? (
                            <div className="bg-white rounded-2xl p-6 border border-bgl-muted/10 text-center flex flex-col items-center justify-center gap-2">
                                <span className="text-3xl">👋</span>
                                <span className="text-lg font-semibold text-bgl-green">See you next month!</span>
                            </div>
                        ) : (
                            <div className="bg-white rounded-2xl p-6 border border-bgl-muted/10 flex items-center gap-6 shadow-[0_4px_12px_rgba(0,0,0,0.02)]">
                                <div className="flex flex-col items-center justify-center shrink-0 min-w-[60px]">
                                    <span className="text-5xl font-display text-bgl-orange leading-none">{daysUntil}</span>
                                    <span className="text-[10px] uppercase font-bold text-bgl-muted tracking-wider mt-1">Days</span>
                                </div>
                                <div className="w-px h-12 bg-bgl-muted/10 shrink-0" />
                                <div className="flex flex-col gap-1">
                                    <span className="text-sm font-semibold text-bgl-muted flex items-center gap-2">
                                        <CalendarBlank weight="bold" /> {new Date(nextMeeting.meetingDate + 'T00:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' })}
                                    </span>
                                    <span className="text-xs text-bgl-muted">Until we have opinions about this.</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>


            </section>
            )}

            {/* Recent Reads Strip */}
            <section className="flex flex-col gap-8 w-full">
                <div className="flex items-end justify-between px-2">
                    <h2 className="text-4xl md:text-5xl font-display text-bgl-green">Recent Reads</h2>
                    <span className="sm:hidden flex items-center gap-1 text-xs font-semibold text-bgl-muted/50 pb-1">
                        swipe <ArrowRight size={11} weight="bold" />
                    </span>
                </div>
                {/* Horizontal scroll snapping trick */}
                <div className="flex gap-4 sm:gap-6 overflow-x-auto pb-8 snap-x w-[calc(100%+2rem)] sm:w-[calc(100%+4rem)] -mx-4 sm:-mx-8 px-4 sm:px-8" style={{ scrollbarWidth: 'none' }}>
                    {recentReads.map(b => (
                        <div key={b.id} className="w-[85vw] sm:w-[360px] shrink-0 snap-start">
                            <BookCard book={b} onClick={() => setSelectedBook(b)} />
                        </div>
                    ))}
                    <div className="w-4 sm:w-8 shrink-0 relative" /> {/* Padding spacer at end */}
                </div>
            </section>

            <AnimatePresence>
                {selectedBook && <BookModal key={selectedBook.id} book={selectedBook} onClose={() => setSelectedBook(null)} />}
            </AnimatePresence>
        </div>
    );
}
