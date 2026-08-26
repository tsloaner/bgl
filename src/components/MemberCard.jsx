import { BookOpen, Star, BookmarkSimple } from '@phosphor-icons/react';
import { getMemberAvgGiven, getMemberReadRate, getReadRateTier } from '../data/books';

export default function MemberCard({ member, books, isAlumni = false, onClick }) {
    const avgGiven = getMemberAvgGiven(member.id, books);
    const ratersCount = books.filter(b => b.ratings[member.id] !== undefined).length;
    const readRate = !isAlumni ? getMemberReadRate(member.id, books) : null;
    const tier = readRate ? getReadRateTier(readRate.rate) : null;

    return (
        <div
            onClick={onClick}
            role={onClick ? 'button' : undefined}
            tabIndex={onClick ? 0 : undefined}
            aria-label={onClick ? `${member.name} — see track record` : undefined}
            onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
            className={`relative flex flex-col bg-white rounded-2xl p-6 magnetic-shadow border ${isAlumni ? 'border-dashed border-bgl-muted/20' : 'border-bgl-muted/10'} transition-transform duration-300 hover:-translate-y-1 ${onClick ? 'cursor-pointer active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bgl-orange' : 'cursor-default'}`}
        >
            <div className="flex items-start mb-4">
                <div>
                    <h3 className="font-display text-2xl text-bgl-green-mid leading-none mb-1">{member.name}</h3>
                    {isAlumni && <span className="text-[10px] uppercase tracking-wider text-bgl-muted font-semibold bg-bgl-muted/10 px-2 py-0.5 rounded-sm">Alumni</span>}
                </div>
            </div>

            <div className="space-y-3 mt-2">
                <div className="flex items-center justify-between text-sm">
                    <span className="text-bgl-muted flex items-center gap-1.5"><BookOpen weight="fill" className="text-bgl-muted/50" /> Books Rated</span>
                    <span className="font-semibold text-bgl-green">{ratersCount}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                    <span className="text-bgl-muted flex items-center gap-1.5"><Star weight="fill" className="text-bgl-muted/50" /> Avg Given</span>
                    <span className="font-semibold text-bgl-green">{avgGiven ? avgGiven.toFixed(2) : '—'}</span>
                </div>
                {readRate && (
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-bgl-muted flex items-center gap-1.5"><BookmarkSimple weight="fill" className="text-bgl-muted/50" /> Read Rate</span>
                        <span className="font-semibold" style={{ color: tier.color }}>{Math.round(readRate.rate * 100)}%</span>
                    </div>
                )}
            </div>

            {readRate && (
                <div className="mt-4">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md" style={{ color: tier.color, backgroundColor: `${tier.color}14` }}>
                        {tier.label}
                    </span>
                </div>
            )}

            {member.favBook && (
                <div className="mt-5 pt-4 border-t border-bgl-muted/10">
                    <p className="text-[10px] text-bgl-muted uppercase tracking-wider font-semibold mb-1">Favorite Book</p>
                    <p className="text-sm text-bgl-green italic line-clamp-1" title={member.favBook}>"{member.favBook}"</p>
                </div>
            )}
        </div>
    );
}
