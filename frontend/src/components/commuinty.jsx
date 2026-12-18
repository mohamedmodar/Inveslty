import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiArrowUpRight, FiRefreshCw, FiSearch } from 'react-icons/fi';
import Navbar from './Navbar';
import Footer from './Footer';
import useMarket from '../hooks/useMarket';
import useNews from '../hooks/useNews';
import { neighbourhoods, ratingCategories } from '../data/neighbourhoods';
import { findDistrict, formatEGP } from '../data/districts';

const topics = [
  { key: 'property', label: 'Property', dot: 'bg-brand', active: 'bg-brand text-white' },
  { key: 'gold', label: 'Gold', dot: 'bg-gold', active: 'bg-gold text-ink' },
  { key: 'currency', label: 'Pound and dollar', dot: 'bg-sea', active: 'bg-sea text-white' },
];

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
const timeAgo = (iso) => {
  if (!iso) return '';
  const mins = Math.round((new Date(iso).getTime() - Date.now()) / 60000);
  if (Math.abs(mins) < 60) return rtf.format(mins, 'minute');
  const hours = Math.round(mins / 60);
  if (Math.abs(hours) < 24) return rtf.format(hours, 'hour');
  return rtf.format(Math.round(hours / 24), 'day');
};

const egp = (n, digits = 0) =>
  new Intl.NumberFormat('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);

/* ---------------------------------------------------------------- Market */

function MarketBoard() {
  const { data, loading, error, reload } = useMarket();

  if (error) {
    return (
      <div className="panel flex flex-col items-start gap-4 p-7 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-ink-soft">{error}</p>
        <button onClick={reload} className="btn btn-ghost !py-2 text-sm">
          <FiRefreshCw /> Try again
        </button>
      </div>
    );
  }

  const skeleton = <span className="inline-block h-8 w-32 animate-pulse rounded-lg bg-paper-deep" />;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* Gold */}
      <section className="panel relative overflow-hidden p-6 sm:p-8" aria-labelledby="gold-h">
        <span className="absolute inset-x-0 top-0 h-1 bg-gold" />
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="gold-h" className="text-lg font-semibold">Gold, per gram</h2>
          {data && <p className="num text-sm text-ink-soft">${egp(data.goldOunceUsd)} / oz</p>}
        </div>
        <dl className="mt-6 grid grid-cols-3 gap-4">
          {(data?.gold || [{ karat: 24 }, { karat: 21 }, { karat: 18 }]).map((g) => (
            <div key={g.karat}>
              <dt className="text-sm text-ink-soft">{g.karat}k</dt>
              <dd className="num display-condensed mt-1 whitespace-nowrap text-2xl sm:text-3xl">
                {loading || !data ? skeleton : <><span className="text-base text-ink-soft">EGP </span>{egp(g.egp)}</>}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-xs leading-relaxed text-ink-soft">
          Calculated from the global spot price. Jewellers in Egypt add a workmanship fee on top.
          {data && <> Updated {timeAgo(data.goldUpdated)}.</>}
        </p>
      </section>

      {/* Currency */}
      <section className="panel relative overflow-hidden p-6 sm:p-8" aria-labelledby="fx-h">
        <span className="absolute inset-x-0 top-0 h-1 bg-sea" />
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="fx-h" className="text-lg font-semibold">Egyptian pound</h2>
          <button onClick={reload} className="flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink" aria-label="Refresh prices">
            <FiRefreshCw className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>
        <p className="mt-6 text-sm text-ink-soft">1 US dollar</p>
        <p className="num display-condensed mt-1 text-4xl sm:text-5xl">
          {loading || !data ? skeleton : <>EGP {egp(data.egpPerUsd, 2)}</>}
        </p>
        <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {data?.currencies
            .filter((c) => c.code !== 'USD')
            .map((c) => (
              <div key={c.code} className="flex gap-1.5">
                <dt className="font-semibold">{c.code}</dt>
                <dd className="num text-ink-soft">{egp(c.egp, 2)}</dd>
              </div>
            ))}
        </dl>
        {data && <p className="mt-6 text-xs text-ink-soft">Mid-market rate, updated {timeAgo(data.fxUpdated)}.</p>}
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ News */

function NewsFeed() {
  const [topic, setTopic] = useState('property');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(10);
  const { items, loading, error, reload } = useNews(topic);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? items.filter((i) => `${i.title} ${i.source}`.toLowerCase().includes(q)) : items;
  }, [items, query]);

  const current = topics.find((t) => t.key === topic);

  return (
    <section aria-labelledby="news-h">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 id="news-h" className="display text-3xl sm:text-4xl">Latest news</h2>
          <p className="mt-3 max-w-lg text-ink-soft">Headlines from the past month on the three things Investly compares.</p>
        </div>
        <div className="relative md:w-72">
          <FiSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft" />
          <input
            type="search"
            placeholder="Filter headlines"
            aria-label="Filter headlines"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="field !rounded-full !bg-white pl-10"
          />
        </div>
      </div>

      <div role="tablist" aria-label="News topic" className="mt-8 flex flex-wrap gap-2">
        {topics.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={topic === t.key}
            onClick={() => {
              setTopic(t.key);
              setLimit(10);
            }}
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              topic === t.key ? t.active : 'bg-white text-ink ring-1 ring-line hover:ring-ink-soft'
            }`}
          >
            {topic !== t.key && <span className={`h-2 w-2 rounded-full ${t.dot}`} />}
            {t.label}
          </button>
        ))}
      </div>

      <div className="panel mt-6 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={topic}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {loading && (
              <ul className="divide-y divide-line" aria-busy="true">
                {Array.from({ length: 6 }, (_, i) => (
                  <li key={i} className="space-y-2 px-6 py-5">
                    <span className="block h-3 w-40 animate-pulse rounded bg-paper-deep" />
                    <span className="block h-5 w-4/5 animate-pulse rounded bg-paper-deep" />
                  </li>
                ))}
              </ul>
            )}

            {!loading && error && (
              <div className="flex flex-col items-start gap-4 p-7">
                <p className="text-ink-soft">{error}</p>
                <button onClick={reload} className="btn btn-ghost !py-2 text-sm">
                  <FiRefreshCw /> Try again
                </button>
              </div>
            )}

            {!loading && !error && filtered.length === 0 && (
              <p className="p-7 text-ink-soft">
                {query ? `No ${current.label.toLowerCase()} headlines mention “${query}”. Try another word.` : 'No headlines yet for this topic. Check back later.'}
              </p>
            )}

            {!loading && !error && filtered.length > 0 && (
              <ul className="divide-y divide-line">
                {filtered.slice(0, limit).map((item) => (
                  <li key={item.link}>
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-start gap-4 px-6 py-5 transition-colors hover:bg-paper/70"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-center gap-x-2 text-sm text-ink-soft">
                          <span className={`h-1.5 w-1.5 rounded-full ${current.dot}`} />
                          <span className="font-medium text-ink">{item.source}</span>
                          <span>{timeAgo(item.publishedAt)}</span>
                        </p>
                        <p className="mt-1.5 text-lg font-medium leading-snug group-hover:underline group-hover:decoration-line group-hover:underline-offset-4">
                          {item.title}
                        </p>
                      </div>
                      <FiArrowUpRight className="mt-1 shrink-0 text-xl text-ink-soft transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden="true" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        </AnimatePresence>
        {!loading && !error && filtered.length > limit && (
          <div className="border-t border-line px-6 py-4">
            <button onClick={() => setLimit((l) => l + 10)} className="text-sm font-semibold text-brand-deep hover:underline">
              Show more headlines
            </button>
          </div>
        )}
      </div>
      <p className="mt-3 text-xs text-ink-soft">Headlines via Google News. Articles open on the publisher’s site.</p>
    </section>
  );
}

/* -------------------------------------------------------- Neighbourhoods */

function NeighbourhoodRatings() {
  const [category, setCategory] = useState('overall');
  const [showAll, setShowAll] = useState(false);

  const ranked = useMemo(
    () =>
      [...neighbourhoods]
        .sort((a, b) => b[category] - a[category] || b.overall - a.overall)
        .map((n) => ({ ...n, price: findDistrict(n.name)?.price })),
    [category]
  );
  const shown = showAll ? ranked : ranked.slice(0, 10);
  const label = ratingCategories.find((c) => c.key === category).label;

  return (
    <section aria-labelledby="hood-h">
      <h2 id="hood-h" className="display text-3xl sm:text-4xl">Neighbourhoods, rated by residents</h2>
      <p className="mt-3 max-w-xl text-ink-soft">
        Scores out of 10 from residents’ reviews on Aqarmap, next to each area’s average asking price.
        Pick what matters to you.
      </p>

      <div className="mt-8 flex flex-wrap gap-2" role="radiogroup" aria-label="Rank neighbourhoods by">
        {ratingCategories.map((c) => (
          <button
            key={c.key}
            role="radio"
            aria-checked={category === c.key}
            onClick={() => setCategory(c.key)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              category === c.key ? 'bg-ink text-paper' : 'bg-white text-ink ring-1 ring-line hover:ring-ink-soft'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="panel mt-6 overflow-hidden">
        <div className="hidden grid-cols-[2.5rem_1fr_1.4fr_8rem] gap-4 border-b border-line px-6 py-3 text-xs font-semibold text-ink-soft sm:grid">
          <span>Rank</span>
          <span>Neighbourhood</span>
          <span>{label}</span>
          <span className="text-right">Avg. EGP / m²</span>
        </div>
        <motion.ol layout className="divide-y divide-line">
          {shown.map((n, i) => (
            <motion.li
              layout="position"
              key={n.name}
              transition={{ type: 'spring', stiffness: 500, damping: 40 }}
              className="grid grid-cols-[2rem_1fr_auto] items-center gap-x-4 gap-y-2 px-6 py-3.5 sm:grid-cols-[2.5rem_1fr_1.4fr_8rem]"
            >
              <span className="num text-sm text-ink-soft">{i + 1}</span>
              <span className="font-medium">{n.name}</span>
              <span className="col-span-2 col-start-2 flex items-center gap-3 sm:col-span-1 sm:col-start-auto">
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-paper-deep">
                  <motion.span
                    className="block h-full rounded-full bg-brand"
                    initial={false}
                    animate={{ width: `${n[category] * 10}%` }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                  />
                </span>
                <span className="num w-8 text-right text-sm font-semibold">{n[category]}</span>
              </span>
              <span className="num col-start-3 row-start-1 text-right text-sm text-ink-soft sm:col-start-auto sm:row-start-auto">
                {n.price ? formatEGP(n.price) : '—'}
              </span>
            </motion.li>
          ))}
        </motion.ol>
        <div className="border-t border-line px-6 py-4">
          <button onClick={() => setShowAll((s) => !s)} className="text-sm font-semibold text-brand-deep hover:underline">
            {showAll ? 'Show top 10 only' : `Show all ${ranked.length} neighbourhoods`}
          </button>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ Page */

const Community = () => (
  <div className="flex min-h-screen flex-col bg-paper">
    <Navbar />

    <main className="flex-grow">
      <section className="mx-auto max-w-7xl px-5 pb-10 pt-14 sm:px-8 lg:pt-20">
        <h1 className="display max-w-4xl text-5xl sm:text-6xl">What Alexandria investors are watching</h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
          Today’s gold and currency prices, the latest property news, and how residents rate each
          neighbourhood.
        </p>
      </section>

      <div className="mx-auto max-w-7xl space-y-20 px-5 pb-24 sm:px-8">
        <MarketBoard />
        <NewsFeed />
        <NeighbourhoodRatings />
      </div>
    </main>

    <Footer />
  </div>
);

export default Community;
