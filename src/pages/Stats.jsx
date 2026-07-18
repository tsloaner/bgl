import { motion } from 'framer-motion';
import { clubData, getAvgRating, getStdDev, getBookTurnout, getMemberAvgGiven, getMemberReadRate, getReadRateTier } from '../data/books';
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
    LineChart, Line, ReferenceLine, CartesianGrid, LabelList
} from 'recharts';
import { Star, BookOpen, Scales, UsersThree, Fire, Lightning } from '@phosphor-icons/react';

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white p-3 border border-bgl-muted/10 rounded-xl magnetic-shadow text-sm">
                <p className="font-bold text-bgl-green mb-1">{payload[0].payload.title || label || payload[0].payload.name}</p>
                <p className="text-bgl-orange font-medium text-lg leading-none">{payload[0].value}</p>
            </div>
        );
    }
    return null;
};

const BellTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white p-3 border border-bgl-muted/10 rounded-xl magnetic-shadow text-sm">
                <p className="text-bgl-orange font-medium text-lg leading-none">{payload[0].value} ratings</p>
            </div>
        );
    }
    return null;
};

const medals = ['🥇', '🥈', '🥉'];

export default function Stats() {
    // --- Data Computations ---

    // 1. Cards Data
    const totalBooks = clubData.books.length;
    const allRatingsList = clubData.books.flatMap(b => Object.entries(b.ratings).filter(([, v]) => typeof v === 'number').map(([id, v]) => ({ book: b, id, val: v })));
    const allTimeAvg = (allRatingsList.reduce((sum, r) => sum + r.val, 0) / allRatingsList.length).toFixed(1);

    // Critic Spectrum data
    const memberAvgs = clubData.members.map(m => ({
        name: m.name,
        avg: getMemberAvgGiven(m.id, clubData.books)
    })).filter(m => m.avg !== null).sort((a, b) => a.avg - b.avg);

    // 2. Chart 1: The Critic Spectrum (Horizontal Bar)
    const criticData = [...memberAvgs].sort((a, b) => a.avg - b.avg).map(m => ({
        name: m.name,
        avg: parseFloat(m.avg.toFixed(2))
    }));

    // 3. Chart 2: The Verdict (Top 5 & Bottom 5 Books)
    const booksWithAvgs = clubData.books.map(b => ({
        title: b.title,
        avg: getAvgRating(b) || 0
    })).sort((a, b) => b.avg - a.avg);

    const top5 = booksWithAvgs.slice(0, 5);
    const bottom5 = booksWithAvgs.slice(-5).reverse();
    const verdictData = [...top5, ...bottom5].map(b => ({
        ...b,
        fill: b.avg >= 7 ? '#2C4B3B' : '#DE6C4A'
    }));

    // 4. Chart 3: Rating by Genre
    const genreMap = clubData.books.reduce((acc, b) => {
        const avg = getAvgRating(b);
        if (avg === null) return acc;
        if (!acc[b.genre]) acc[b.genre] = { total: 0, count: 0 };
        acc[b.genre].total += avg;
        acc[b.genre].count += 1;
        return acc;
    }, {});
    const genreData = Object.entries(genreMap)
        .map(([name, { total, count }]) => {
            const avg = parseFloat((total / count).toFixed(2));
            const fill = avg >= 8 ? '#2C4B3B' : avg >= 7 ? '#4B8064' : avg >= 6.5 ? '#8BAD98' : '#DE6C4A';
            return { name, label: `${name} (${count})`, avg, count, fill };
        })
        .sort((a, b) => b.avg - a.avg);

    // 5. Chart 4: The Bell Curve (Histogram of all scores)
    const buckets = Array.from({ length: 10 }, (_, i) => ({ range: `${i + 1}`, count: 0 }));
    allRatingsList.forEach(r => {
        let bucketIdx = Math.floor(r.val) - 1;
        if (bucketIdx < 0) bucketIdx = 0;
        if (bucketIdx > 9) bucketIdx = 9;
        buckets[bucketIdx].count += 1;
    });

    // 6. Ratings Over Time
    const ratingsOverTime = [...clubData.books]
        .sort((a, b) => new Date(a.meetingDate) - new Date(b.meetingDate))
        .map(b => ({
            meeting: new Date(b.meetingDate + 'T00:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', year: '2-digit' }),
            avg: parseFloat((getAvgRating(b) || 0).toFixed(2)),
            title: b.title,
        }));
    const overallAvg = parseFloat(allTimeAvg);

    // 7. Host Rankings
    const hostMap = {};
    clubData.books.forEach(b => {
        const avg = getAvgRating(b);
        if (avg === null) return;
        b.host.split(' & ').map(h => h.trim()).forEach(hostName => {
            if (!hostMap[hostName]) hostMap[hostName] = { name: hostName, total: 0, count: 0, books: [] };
            hostMap[hostName].total += avg;
            hostMap[hostName].count += 1;
            hostMap[hostName].books.push({ title: b.title, avg });
        });
    });
    const hostRankings = Object.values(hostMap)
        .map(h => ({
            name: h.name,
            avg: parseFloat((h.total / h.count).toFixed(2)),
            booksCount: h.count,
            bestPick: [...h.books].sort((a, b) => b.avg - a.avg)[0],
        }))
        .sort((a, b) => b.avg - a.avg);

    // 7b. The Accountability Report (who actually does the reading)
    const readRateData = clubData.members
        .map(m => {
            const rr = getMemberReadRate(m.id);
            return rr ? { name: m.name, ...rr, tier: getReadRateTier(rr.rate) } : null;
        })
        .filter(Boolean)
        .sort((a, b) => b.rate - a.rate || b.eligible - a.eligible);

    // 8. The Oracle (closest to club avg)
    const oracleStats = clubData.members.map(m => {
        const rated = clubData.books.filter(b => b.ratings[m.id] !== undefined);
        if (rated.length < 3) return null;
        const deviations = rated.map(b => Math.abs(b.ratings[m.id] - (getAvgRating(b) || 0)));
        const avgDev = deviations.reduce((a, b) => a + b, 0) / deviations.length;
        return { name: m.name, avgDev: parseFloat(avgDev.toFixed(2)), booksRated: rated.length };
    }).filter(Boolean).sort((a, b) => a.avgDev - b.avgDev);
    const maxDev = Math.max(...oracleStats.map(o => o.avgDev));

    // 9. The Superlatives
    const ratedBooks = clubData.books.filter(b => getAvgRating(b) !== null);

    const mostDivisive = [...ratedBooks].sort((a, b) => getStdDev(b) - getStdDev(a))[0];
    const divisiveVals = Object.values(mostDivisive.ratings).filter(v => typeof v === 'number');
    const divisiveSpread = { min: Math.min(...divisiveVals), max: Math.max(...divisiveVals) };

    const bestTurnout = ratedBooks
        .map(b => ({ book: b, ...getBookTurnout(b) }))
        .sort((a, b) => b.pct - a.pct || b.raters - a.raters)[0];

    const chrono = [...ratedBooks].sort((a, b) => a.meetingNumber - b.meetingNumber);
    let bestStreak = { len: 0, start: 0, end: 0 };
    let run = 0, runStart = 0;
    chrono.forEach((b, i) => {
        if ((getAvgRating(b) || 0) >= 7) {
            if (run === 0) runStart = i;
            run += 1;
            if (run > bestStreak.len) bestStreak = { len: run, start: runStart, end: i };
        } else {
            run = 0;
        }
    });
    const streakBooks = chrono.slice(bestStreak.start, bestStreak.end + 1);

    const everyone = [...clubData.members, ...clubData.alumni];
    const memberName = (id) => everyone.find(m => m.id === id)?.name || id;
    const spiciest = allRatingsList
        .map(r => ({ ...r, avg: getAvgRating(r.book) || 0 }))
        .sort((a, b) => Math.abs(b.val - b.avg) - Math.abs(a.val - a.avg))[0];

    return (
        <div className="w-full max-w-7xl mx-auto flex flex-col gap-12 mt-8 md:mt-16 px-4">

            {/* Header */}
            <div className="flex flex-col gap-4">
                <h1 className="font-display text-5xl md:text-7xl text-bgl-green uppercase tracking-tighter">The Data</h1>
                <p className="text-bgl-muted text-xl">Because opinions are just data with feelings.</p>
            </div>

            {/* Stat Cards */}
            <section className="grid grid-cols-2 gap-4 md:gap-6 max-w-sm">
                <div className="relative bg-white p-6 rounded-3xl border border-bgl-muted/10 magnetic-shadow flex flex-col justify-end min-h-[140px]">
                    <BookOpen className="text-bgl-green text-xl absolute top-5 right-5" />
                    <span className="text-4xl font-display text-bgl-green mb-1">{totalBooks}</span>
                    <span className="text-[10px] font-bold text-bgl-muted uppercase tracking-wider">Books Read</span>
                </div>
                <div className="relative bg-white p-6 rounded-3xl border border-bgl-muted/10 magnetic-shadow flex flex-col justify-end min-h-[140px]">
                    <Star weight="fill" className="text-bgl-orange text-xl absolute top-5 right-5" />
                    <span className="text-4xl font-display text-bgl-green mb-1">{allTimeAvg}</span>
                    <span className="text-[10px] font-bold text-bgl-muted uppercase tracking-wider">Club Average</span>
                </div>
            </section>

            {/* Charts Grid */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                {/* ── About the Books ─────────────────────────────── */}
                <div className="lg:col-span-2 flex items-center gap-6 pt-2">
                    <h2 className="font-display text-2xl text-bgl-green whitespace-nowrap">About the Books</h2>
                    <div className="flex-1 h-px bg-bgl-muted/10" />
                </div>

                {/* Ratings Over Time — full width */}
                <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-bgl-muted/10 magnetic-shadow lg:col-span-2">
                    <h3 className="text-2xl font-display text-bgl-green mb-2">Ratings Over Time</h3>
                    <p className="text-sm text-bgl-muted mb-8">Average club rating per meeting. Dashed line is the all-time average.</p>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={ratingsOverTime} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                                <CartesianGrid horizontal={true} vertical={false} stroke="#5C6359" strokeOpacity={0.07} />
                                <XAxis dataKey="meeting" axisLine={false} tickLine={false} tick={{ fill: '#5C6359', fontSize: 12 }} />
                                <YAxis domain={[0, 10]} hide />
                                <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#5C6359', strokeWidth: 1, opacity: 0.2 }} />
                                <ReferenceLine y={overallAvg} stroke="#DE6C4A" strokeDasharray="6 4" strokeWidth={1.5} />
                                <Line
                                    type="monotone"
                                    dataKey="avg"
                                    stroke="#2C4B3B"
                                    strokeWidth={2.5}
                                    dot={{ fill: '#2C4B3B', r: 5, strokeWidth: 0 }}
                                    activeDot={{ fill: '#DE6C4A', r: 7, strokeWidth: 0 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* The Verdict */}
                <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-bgl-muted/10 magnetic-shadow overflow-hidden">
                    <h3 className="text-2xl font-display text-bgl-green mb-2">The Verdict</h3>
                    <div className="flex items-center justify-between mb-8">
                        <p className="text-sm text-bgl-muted">Top 5 loved vs. bottom 5 endured.</p>
                        <div className="flex items-center gap-4 shrink-0 ml-4">
                            <div className="flex items-center gap-1.5">
                                <div className="w-3 h-3 rounded-sm bg-bgl-green" />
                                <span className="text-xs text-bgl-muted font-medium">Top 5</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <div className="w-3 h-3 rounded-sm bg-bgl-orange" />
                                <span className="text-xs text-bgl-muted font-medium">Bottom 5</span>
                            </div>
                        </div>
                    </div>
                    <div className="h-[400px] w-full mt-auto">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={verdictData} margin={{ top: 24, right: 0, left: 0, bottom: 10 }}>
                                <CartesianGrid horizontal={true} vertical={false} stroke="#5C6359" strokeOpacity={0.07} />
                                <XAxis dataKey="title" axisLine={false} tickLine={false} tick={false} height={10} />
                                <YAxis domain={[0, 10]} hide />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#5C6359', opacity: 0.05 }} />
                                <Bar dataKey="avg" radius={[10, 10, 0, 0]}>
                                    {verdictData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.fill} />
                                    ))}
                                    <LabelList
                                        dataKey="avg"
                                        position="top"
                                        formatter={(v) => v.toFixed(1)}
                                        style={{ fill: '#5C6359', fontSize: 11, fontWeight: 700 }}
                                    />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* What We're Into */}
                <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-bgl-muted/10 magnetic-shadow">
                    <h3 className="text-2xl font-display text-bgl-green mb-2">What We're Into</h3>
                    <p className="text-sm text-bgl-muted mb-8">Average club rating by genre, ranked.</p>
                    <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={genreData} layout="vertical" margin={{ top: 0, right: 50, left: 10, bottom: 0 }}>
                                <CartesianGrid horizontal={false} vertical={true} stroke="#5C6359" strokeOpacity={0.07} />
                                <XAxis type="number" domain={[0, 10]} hide />
                                <YAxis dataKey="label" type="category" axisLine={false} tickLine={false} width={145} tick={{ fill: '#2C4B3B', fontWeight: 600, fontSize: 12 }} />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#5C6359', opacity: 0.05 }} />
                                <Bar dataKey="avg" radius={[0, 8, 8, 0]} barSize={22}>
                                    {genreData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.fill} />
                                    ))}
                                    <LabelList
                                        dataKey="avg"
                                        position="right"
                                        formatter={(v) => v.toFixed(1)}
                                        style={{ fill: '#5C6359', fontSize: 11, fontWeight: 700 }}
                                    />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* ── About the People ────────────────────────────── */}
                <div className="lg:col-span-2 flex items-center gap-6 pt-6">
                    <h2 className="font-display text-2xl text-bgl-green whitespace-nowrap">About the People</h2>
                    <div className="flex-1 h-px bg-bgl-muted/10" />
                </div>

                {/* The Accountability Report */}
                <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-bgl-muted/10 magnetic-shadow">
                    <h3 className="text-2xl font-display text-bgl-green mb-2">The Accountability Report</h3>
                    <p className="text-sm text-bgl-muted mb-6">Who's done their homework? <span className="text-bgl-green font-bold">Devout</span> vs <span className="text-bgl-orange font-bold">Here for the Wine</span>.</p>
                    <div className="space-y-3">
                        {readRateData.map((member, index) => (
                            <div key={member.name} className="flex items-center gap-3">
                                <span className="w-5 text-xs font-bold text-bgl-muted text-center shrink-0">{index + 1}</span>
                                <span className="w-16 text-sm font-semibold text-bgl-green truncate shrink-0">{member.name}</span>
                                <div className="flex-1 h-3 bg-bgl-muted/10 rounded-full overflow-hidden">
                                    <motion.div
                                        className="h-full rounded-full"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${member.rate * 100}%` }}
                                        transition={{ duration: 0.7, delay: index * 0.04, ease: [0.25, 1, 0.5, 1] }}
                                        style={{ backgroundColor: member.tier.color }}
                                    />
                                </div>
                                <span className="w-9 text-sm font-bold text-right shrink-0" style={{ color: member.tier.color }}>{Math.round(member.rate * 100)}%</span>
                            </div>
                        ))}
                    </div>
                    <p className="text-[10px] text-bgl-muted mt-6 uppercase tracking-wider font-semibold">Counted from each member's first meeting onward · Active roster only</p>
                </div>

                {/* The Critic Spectrum */}
                <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-bgl-muted/10 magnetic-shadow">
                    <h3 className="text-2xl font-display text-bgl-green mb-2">The Critic Spectrum</h3>
                    <p className="text-sm text-bgl-muted mb-8">All-time average rating given. <span className="text-bgl-orange font-bold">Harsh &larr;</span> vs <span className="text-bgl-green font-bold">&rarr; Easy</span></p>
                    <div className="h-[400px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={criticData} layout="vertical" margin={{ top: 0, right: 30, left: 40, bottom: 0 }}>
                                <CartesianGrid horizontal={false} vertical={true} stroke="#5C6359" strokeOpacity={0.07} />
                                <XAxis type="number" domain={[0, 10]} hide />
                                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#2C4B3B', fontWeight: 600 }} />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#5C6359', opacity: 0.05 }} />
                                <Bar dataKey="avg" radius={[0, 10, 10, 0]} barSize={20}>
                                    {criticData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.avg < overallAvg ? '#DE6C4A' : '#2C4B3B'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* The Oracle */}
                <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-bgl-muted/10 magnetic-shadow">
                    <h3 className="text-2xl font-display text-bgl-green mb-2">The Oracle</h3>
                    <p className="text-sm text-bgl-muted mb-6">Whose ratings best predict the club's average? Lower deviation = closer to the hive mind.</p>
                    <div className="space-y-3">
                        {oracleStats.map((member, index) => {
                            const accuracy = 1 - (member.avgDev / (maxDev + 0.5));
                            const barColor = member.avgDev <= 1.0 ? '#2C4B3B' : member.avgDev <= 1.5 ? '#4B8064' : member.avgDev <= 2.0 ? '#8BAD98' : '#DE6C4A';
                            return (
                                <div key={member.name} className="flex items-center gap-3">
                                    <span className="w-6 text-base text-center shrink-0">
                                        {index < 3 ? medals[index] : <span className="text-xs font-bold text-bgl-muted">{index + 1}</span>}
                                    </span>
                                    <span className="w-16 text-sm font-semibold text-bgl-green truncate shrink-0">{member.name}</span>
                                    <div className="flex-1 h-3 bg-bgl-muted/10 rounded-full overflow-hidden">
                                        <motion.div
                                            className="h-full rounded-full"
                                            initial={{ width: 0 }}
                                            animate={{ width: `${accuracy * 100}%` }}
                                            transition={{ duration: 0.7, delay: index * 0.05, ease: [0.25, 1, 0.5, 1] }}
                                            style={{ backgroundColor: barColor }}
                                        />
                                    </div>
                                    <span className="w-16 text-xs font-bold text-right shrink-0" style={{ color: barColor }}>±{member.avgDev.toFixed(2)} pts</span>
                                </div>
                            );
                        })}
                    </div>
                    <p className="text-[10px] text-bgl-muted mt-6 uppercase tracking-wider font-semibold">Min. 3 books rated to qualify</p>
                </div>

                {/* Host Rankings */}
                <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-bgl-muted/10 magnetic-shadow">
                    <h3 className="text-2xl font-display text-bgl-green mb-2">Host Rankings</h3>
                    <p className="text-sm text-bgl-muted mb-6">Ranked by average club rating of their book picks.</p>
                    <div className="space-y-3">
                        {hostRankings.map((host, index) => {
                            const barColor = host.avg >= 8 ? '#2C4B3B' : host.avg >= 7 ? '#4B8064' : host.avg >= 6.5 ? '#8BAD98' : '#DE6C4A';
                            return (
                                <div key={host.name} className="flex items-center gap-3">
                                    <span className="w-6 text-base text-center shrink-0">
                                        {index < 3 ? medals[index] : <span className="text-xs font-bold text-bgl-muted">{index + 1}</span>}
                                    </span>
                                    <span className="w-16 text-sm font-semibold text-bgl-green truncate shrink-0">{host.name}</span>
                                    <div className="flex-1 h-3 bg-bgl-muted/10 rounded-full overflow-hidden">
                                        <motion.div
                                            className="h-full rounded-full"
                                            initial={{ width: 0 }}
                                            animate={{ width: `${(host.avg / 10) * 100}%` }}
                                            transition={{ duration: 0.7, delay: index * 0.05, ease: [0.25, 1, 0.5, 1] }}
                                            style={{ backgroundColor: barColor }}
                                        />
                                    </div>
                                    <span className="w-10 text-sm font-bold text-right shrink-0" style={{ color: barColor }}>{host.avg.toFixed(2)}</span>
                                </div>
                            );
                        })}
                    </div>
                    <p className="text-[10px] text-bgl-muted mt-6 uppercase tracking-wider font-semibold">Co-hosts credited individually</p>
                </div>

                {/* The Bell Curve */}
                <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-bgl-muted/10 magnetic-shadow">
                    <h3 className="text-2xl font-display text-bgl-green mb-2">The Bell Curve</h3>
                    <p className="text-sm text-bgl-muted mb-8">Histogram of every rating ever given. Each bar = one point on the 1–10 scale.</p>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={buckets} margin={{ top: 20, right: 0, left: 0, bottom: 0 }}>
                                <XAxis dataKey="range" axisLine={false} tickLine={false} tick={{ fill: '#5C6359' }} />
                                <YAxis hide />
                                <Tooltip content={<BellTooltip />} cursor={{ fill: '#5C6359', opacity: 0.05 }} />
                                <Bar dataKey="count" fill="#2C4B3B" radius={[8, 8, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

            </section>

            {/* The Superlatives */}
            <section className="flex flex-col gap-6">
                <div className="flex items-center gap-6">
                    <h2 className="font-display text-2xl text-bgl-green whitespace-nowrap">The Superlatives</h2>
                    <div className="flex-1 h-px bg-bgl-muted/10" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">

                    {/* Most Divisive */}
                    <div className="relative bg-bgl-green p-6 rounded-3xl magnetic-shadow flex flex-col min-h-[180px]">
                        <span className="text-[10px] font-bold text-bgl-cream/70 uppercase tracking-wider flex items-center gap-1.5 mb-3"><Scales weight="bold" /> Most Divisive</span>
                        <span className="text-2xl font-display text-white leading-tight line-clamp-2 mb-2">{mostDivisive.title}</span>
                        <span className="text-sm text-bgl-cream/80 mt-auto">Scores ran <span className="text-bgl-orange font-bold">{divisiveSpread.min}</span> to <span className="text-bgl-orange font-bold">{divisiveSpread.max}</span>. Discuss.</span>
                    </div>

                    {/* Best Turnout */}
                    <div className="relative bg-white p-6 rounded-3xl border border-bgl-muted/10 magnetic-shadow flex flex-col min-h-[180px]">
                        <span className="text-[10px] font-bold text-bgl-muted uppercase tracking-wider flex items-center gap-1.5 mb-3"><UsersThree weight="bold" /> Best Turnout</span>
                        <span className="text-2xl font-display text-bgl-green leading-tight line-clamp-2 mb-2">{bestTurnout.book.title}</span>
                        <span className="text-sm text-bgl-muted mt-auto">{bestTurnout.raters} of {bestTurnout.eligible} did the reading ({Math.round(bestTurnout.pct * 100)}%). Peak accountability.</span>
                    </div>

                    {/* Hot Streak */}
                    <div className="relative bg-white p-6 rounded-3xl border border-bgl-muted/10 magnetic-shadow flex flex-col min-h-[180px]">
                        <span className="text-[10px] font-bold text-bgl-muted uppercase tracking-wider flex items-center gap-1.5 mb-3"><Fire weight="bold" /> Hot Streak</span>
                        <span className="text-2xl font-display text-bgl-green leading-tight mb-2">{bestStreak.len} bangers in a row</span>
                        <span className="text-sm text-bgl-muted mt-auto line-clamp-3">
                            <span className="italic">{streakBooks[0]?.title}</span> through <span className="italic">{streakBooks[streakBooks.length - 1]?.title}</span> — all rated 7+.
                        </span>
                    </div>

                    {/* Spiciest Take */}
                    <div className="relative bg-white p-6 rounded-3xl border border-bgl-muted/10 magnetic-shadow flex flex-col min-h-[180px]">
                        <span className="text-[10px] font-bold text-bgl-muted uppercase tracking-wider flex items-center gap-1.5 mb-3"><Lightning weight="bold" /> Spiciest Take</span>
                        <span className="text-2xl font-display text-bgl-green leading-tight line-clamp-2 mb-2">{spiciest.book.title}</span>
                        <span className="text-sm text-bgl-muted mt-auto">{memberName(spiciest.id)} said <span className="font-bold text-bgl-orange">{spiciest.val}</span>. The club said {spiciest.avg.toFixed(1)}.</span>
                    </div>

                </div>
            </section>
        </div>
    );
}
