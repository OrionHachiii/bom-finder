// frontend/components/sections/Marketplace.tsx
'use client';

import { ExternalLink, Loader2, Tag, PackageSearch } from 'lucide-react';
import { GlassContainer } from '../ui/Layout/GlassContainer';

interface Offer {
  part_name: string;
  title: string;
  url: string;
  unit_price_usd: number | null;
  rating: number | null;
  source: string;
  score: number;
  score_explanation: string;
}

interface MarketplaceProps {
  offers: Offer[];
  isLoading: boolean;
}

export const Marketplace: React.FC<MarketplaceProps> = ({ offers, isLoading }) => {

  if (isLoading) {
    return (
      <div className="w-full py-20 flex flex-col items-center justify-center text-slate-400 animate-in fade-in">
        <Loader2 className="animate-spin mb-4 text-primary-blue" size={40} />
        <p className="font-medium">Crawling live prices from Amazon...</p>
        <p className="text-xs mt-2 text-slate-300">This involves a real browser, please wait (~10s).</p>
      </div>
    );
  }

  if (!offers || offers.length === 0) {
    return (
      <div className="w-full py-20 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-100 rounded-3xl">
        <PackageSearch size={48} className="mb-4 opacity-20" />
        <p>No offers found yet.</p>
        <p className="text-sm">Click "Find Best Prices" in the Blueprint to start.</p>
      </div>
    );
  }

  // Group offers by part name.
  const groupedOffers = offers.reduce((acc, offer) => {
    const key = offer.part_name || "Unknown Part";
    if (!acc[key]) acc[key] = [];
    acc[key].push(offer);
    return acc;
  }, {} as Record<string, Offer[]>);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Sourcing List</h2>
        <span className="text-xs font-bold bg-green-100 text-green-700 px-3 py-1 rounded-full">Live Prices</span>
      </div>

      {Object.entries(groupedOffers).map(([partName, partOffers]) => (
        <GlassContainer key={partName} className="!p-0 overflow-hidden bg-white border-gray-200 shadow-sm">
          {/* Part group header */}
          <div className="px-6 py-4 bg-slate-50 border-b border-gray-100 flex items-center gap-2">
            <Tag size={16} className="text-primary-blue" />
            <h3 className="font-bold text-slate-800">{partName}</h3>
            <span className="text-xs text-slate-400 font-medium ml-2">{partOffers.length} options found</span>
          </div>

          {/* Offer list */}
          <div className="divide-y divide-gray-50">
            {partOffers.map((offer, idx) => (
              <div key={idx} className="p-4 hover:bg-blue-50/30 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">

                {/* Product title and source */}
                <div className="flex-1 min-w-0">
                    <a href={offer.url} target="_blank" rel="noopener noreferrer" className="font-medium text-slate-900 hover:text-primary-blue hover:underline truncate block text-sm sm:text-base mb-1">
                        {offer.title}
                    </a>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span className="uppercase tracking-wider font-bold text-slate-400">{offer.source}</span>
                        {offer.rating && (
                            <span className="flex items-center text-yellow-600 font-bold">
                                ★ {offer.rating}
                            </span>
                        )}
                        {/* Optional AI score */}
                        {offer.score > 0 && <span className="text-green-600 font-mono">Score: {offer.score}</span>}
                    </div>
                </div>

                {/* Price and purchase action */}
                <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                        {offer.unit_price_usd ? (
                            <div className="text-lg font-bold text-slate-900">${offer.unit_price_usd.toFixed(2)}</div>
                        ) : (
                            <div className="text-sm text-slate-400 italic">Check Price</div>
                        )}
                    </div>

                    <a
                        href={offer.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-slate-900 hover:bg-blue-600 text-white p-2 sm:px-4 sm:py-2 rounded-lg sm:rounded-full transition-all shadow-md hover:shadow-lg active:scale-95 flex items-center gap-2"
                    >
                        <span className="hidden sm:inline text-sm font-bold">Buy</span>
                        <ExternalLink size={16} />
                    </a>
                </div>

              </div>
            ))}
          </div>
        </GlassContainer>
      ))}
    </div>
  );
};
