import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaBuilding, FaCoins, FaDollarSign } from 'react-icons/fa';
import { useUser } from '../context/UserContext';
import Navbar from './Navbar';
import Footer from './Footer';
import CoastHero from './hero/CoastHero';
import { districts, formatEGP, maxPrice } from '../data/districts';

const assets = [
  {
    name: 'Property',
    icon: FaBuilding,
    rail: 'bg-brand',
    tint: 'bg-brand-tint',
    text: 'text-brand-deep',
    body: 'Apartments in the districts that fit your budget, with the size you can afford and what they could earn.',
    youGet: ['Recommended districts and neighbourhoods', 'Affordable apartment size', 'Potential earnings, pros and cons'],
  },
  {
    name: 'Gold',
    icon: FaCoins,
    rail: 'bg-gold',
    tint: 'bg-gold-tint',
    text: 'text-[#8a6a14]',
    body: 'A store of value that is easy to sell. Useful when you need your money within reach.',
    youGet: ['Expected return range', 'Liquidity and risk level', 'Potential earnings on your capital'],
  },
  {
    name: 'US dollars',
    icon: FaDollarSign,
    rail: 'bg-sea',
    tint: 'bg-sea-tint',
    text: 'text-sea',
    body: 'Protection against the pound losing value, measured against the same goals as the other two.',
    youGet: ['Expected return range', 'Liquidity and risk level', 'Potential earnings on your capital'],
  },
];

const steps = [
  {
    title: 'Tell us about your money',
    body: 'Nine short questions: your goal, how much risk you accept, when you need the money and how much you have.',
  },
  {
    title: 'See all three side by side',
    body: 'Property, gold and dollars are compared against your answers, with return ranges, liquidity and risk.',
  },
  {
    title: 'Get one clear recommendation',
    body: 'A best option for your situation, plus a diversified plan if spreading your capital makes more sense.',
  },
];

const ranked = [...districts].sort((a, b) => b.price - a.price);
const priciest = ranked.slice(0, 6);
const cheapest = ranked.slice(-6).reverse();

function PriceList({ title, items, tone }) {
  return (
    <div>
      <h3 className="mb-4 text-sm font-semibold text-ink-soft">{title}</h3>
      <ul className="space-y-3">
        {items.map((d) => (
          <li key={d.name} className="grid grid-cols-[7.5rem_1fr_auto] items-center gap-3 sm:grid-cols-[9rem_1fr_auto]">
            <span className="truncate font-medium">{d.name}</span>
            <span className="h-2 overflow-hidden rounded-full bg-paper-deep">
              <span className={`block h-full rounded-full ${tone}`} style={{ width: `${(d.price / maxPrice) * 100}%` }} />
            </span>
            <span className="num text-right text-sm text-ink-soft">{formatEGP(d.price)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const HomePage = () => {
  const navigate = useNavigate();
  const { user } = useUser();

  const handleSellClick = () => {
    if (!user) {
      localStorage.setItem('redirectAfterLogin', '/sell');
      navigate('/signin');
    } else navigate('/sell');
  };
  const handleInvestClick = () => {
    if (!user) {
      localStorage.setItem('redirectAfterLogin', '/investment');
      navigate('/signin');
    } else navigate('/investment');
  };

  const rise = (delay) => ({
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] },
  });

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />

      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 pb-10 pt-10 sm:px-8 lg:grid-cols-12 lg:gap-4 lg:pb-16 lg:pt-16">
          <div className="lg:col-span-5 lg:pt-8">
            <motion.h1 {...rise(0)} className="display text-[2.6rem] sm:text-6xl lg:text-[4.1rem]">
              Where should your savings live?
            </motion.h1>
            <motion.p {...rise(0.12)} className="mt-6 max-w-md text-lg leading-relaxed text-ink-soft">
              Compare Alexandria property, gold and US dollars against your own goals, or find out
              what your apartment would sell for today.
            </motion.p>
            <motion.div {...rise(0.24)} className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button onClick={handleInvestClick} className="btn btn-primary">
                Get investment advice
              </button>
              <button onClick={handleSellClick} className="btn btn-ghost">
                Estimate my apartment
              </button>
            </motion.div>
            <motion.p {...rise(0.36)} className="mt-8 max-w-md text-sm text-ink-soft">
              The model shows Alexandria from Abu Talat to El Mamoura. Each tower is a
              district, as tall as its average price per square metre.
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.1 }}
            className="relative h-[340px] sm:h-[440px] lg:col-span-7 lg:h-[560px]"
          >
            <CoastHero />
          </motion.div>
        </div>
        <div className="shoreline" />
      </section>

      <main className="flex-grow">
        {/* ---------- District prices ---------- */}
        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="display text-3xl sm:text-4xl">A square metre, district by district</h2>
              <p className="mt-4 max-w-sm leading-relaxed text-ink-soft">
                The same price data powers our apartment estimates and property recommendations.
                Prices are average asking prices in EGP per m².
              </p>
            </div>
            <div className="grid gap-10 sm:grid-cols-2 lg:col-span-8">
              <PriceList title="Highest per m²" items={priciest} tone="bg-ink" />
              <PriceList title="Most affordable per m²" items={cheapest} tone="bg-[#a9d4b1]" />
            </div>
          </div>
        </section>

        {/* ---------- Three assets ---------- */}
        <section className="border-y border-line bg-white">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
            <h2 className="display max-w-2xl text-3xl sm:text-4xl">Three places to put your money</h2>
            <p className="mt-4 max-w-xl leading-relaxed text-ink-soft">
              Each recommendation weighs all three, so you can see what you give up with every choice.
            </p>

            <div className="mt-12 divide-y divide-line border-y border-line">
              {assets.map(({ name, icon: Icon, rail, tint, text, body, youGet }) => (
                <div key={name} className="group relative grid gap-6 py-8 pl-6 md:grid-cols-12 md:gap-8">
                  <span className={`absolute bottom-8 left-0 top-8 w-1 rounded-full ${rail} transition-[width] duration-300 group-hover:w-1.5`} />
                  <div className="flex items-center gap-4 md:col-span-4">
                    <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tint} ${text}`}>
                      <Icon className="text-xl" />
                    </span>
                    <h3 className="display-condensed text-3xl">{name}</h3>
                  </div>
                  <p className="leading-relaxed text-ink-soft md:col-span-4">{body}</p>
                  <ul className="space-y-1.5 text-sm md:col-span-4">
                    {youGet.map((g) => (
                      <li key={g} className="flex gap-2">
                        <span className={`mt-[0.45rem] h-1.5 w-1.5 shrink-0 rounded-full ${rail}`} />
                        {g}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- How advice works (a real sequence) ---------- */}
        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <h2 className="display max-w-2xl text-3xl sm:text-4xl">How the advice works</h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {steps.map((s, i) => (
              <li key={s.title} className="relative">
                <span className="display num block text-6xl text-brand/25">{i + 1}</span>
                <h3 className="mt-3 text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-soft">{s.body}</p>
              </li>
            ))}
          </ol>
          <button onClick={handleInvestClick} className="btn btn-primary mt-12">
            Start the questionnaire
          </button>
        </section>

        {/* ---------- Sell estimate ---------- */}
        <section className="px-5 pb-20 sm:px-8">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[28px] bg-ink px-6 py-14 text-paper sm:px-12 md:py-16">
            <svg className="pointer-events-none absolute -right-10 bottom-0 h-full w-[55%] opacity-[0.12]" viewBox="0 0 300 160" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
              {[...districts].sort((a, b) => a.x - b.x).map((d, i) => {
                const h = (d.price / maxPrice) * 140;
                return <rect key={d.name} x={i * 9.6} y={160 - h} width="7" height={h} fill="#eef3f0" />;
              })}
            </svg>
            <div className="relative max-w-xl">
              <h2 className="display text-3xl sm:text-5xl">What would your apartment sell for?</h2>
              <p className="mt-5 leading-relaxed text-paper/75">
                Enter the district, size, rooms, floor, finish and view. Our price model, trained on
                Alexandria listings, returns an estimate in seconds.
              </p>
              <button onClick={handleSellClick} className="btn mt-8 bg-paper text-ink hover:bg-brand-tint">
                Estimate my apartment
              </button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default HomePage;
