import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { FaBuilding, FaCoins, FaDollarSign } from 'react-icons/fa';
import Navbar from './Navbar';
import Footer from './Footer';

const tones = {
    property: { rail: 'bg-brand', tint: 'bg-brand-tint', text: 'text-brand-deep', Icon: FaBuilding, label: 'Property' },
    gold: { rail: 'bg-gold', tint: 'bg-gold-tint', text: 'text-[#8a6a14]', Icon: FaCoins, label: 'Gold' },
    usd: { rail: 'bg-sea', tint: 'bg-sea-tint', text: 'text-sea', Icon: FaDollarSign, label: 'US dollars' },
};

const Fact = ({ label, children }) => (
    <div className="flex flex-col gap-0.5 border-b border-line py-2.5 last:border-0">
        <dt className="text-xs font-medium text-ink-soft">{label}</dt>
        <dd className="font-medium">{children}</dd>
    </div>
);

const OptionCard = ({ tone, title, children, pros, cons, renderFeatures }) => {
    const t = tones[tone];
    return (
        <article className="panel relative flex flex-col overflow-hidden">
            <span className={`absolute inset-x-0 top-0 h-1 ${t.rail}`} />
            <div className="flex items-center gap-3 px-6 pt-7">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${t.tint} ${t.text}`}>
                    <t.Icon />
                </span>
                <div>
                    {tone === 'property' && <p className="text-xs font-medium text-ink-soft">{t.label}</p>}
                    <h2 className="display-condensed text-2xl">{title}</h2>
                </div>
            </div>
            <dl className="px-6 pt-4">{children}</dl>
            <div className="mt-auto grid gap-5 px-6 pb-7 pt-5">
                <div>
                    <h3 className="mb-2 text-sm font-semibold text-brand-deep">Pros</h3>
                    {renderFeatures(pros, 'text-ink')}
                </div>
                <div>
                    <h3 className="mb-2 text-sm font-semibold text-danger">Cons</h3>
                    {renderFeatures(cons, 'text-ink')}
                </div>
            </div>
        </article>
    );
};

const InvestmentResultPage = () => {
    const location = useLocation();
    const { advice } = location.state || {};

    if (!advice) {
        return (
            <div className="flex min-h-screen flex-col bg-paper">
                <Navbar />
                <main className="mx-auto flex max-w-xl flex-grow flex-col items-start justify-center px-5 py-20">
                    <h1 className="display text-3xl sm:text-4xl">There’s no advice to show yet</h1>
                    <p className="mt-4 text-lg text-ink-soft">
                        Answer the questionnaire and your recommendation will appear here.
                    </p>
                    <Link to="/investment" className="btn btn-primary mt-8">
                        Go to the questionnaire
                    </Link>
                </main>
                <Footer />
            </div>
        );
    }

    // Helper function to render a list of items from a comma-separated string
    const renderFeatures = (itemsString, colorClass) => {
        if (!itemsString) return null;
        const items = itemsString.split(',').map(item => item.trim());
        return (
            <ul className="space-y-1.5 text-sm leading-relaxed">
                {items.map((item, index) => (
                    <li key={index} className={`flex gap-2 ${colorClass}`}>
                        <span className="mt-[0.5rem] h-1 w-1 shrink-0 rounded-full bg-current opacity-60" />
                        {item}
                    </li>
                ))}
            </ul>
        );
    };

    // Accessing data based on the new JSON structure
    const realEstate = advice?.real_estate;
    const gold = advice?.gold;
    const usd = advice?.usd;
    const bestOption = advice?.bestOption;

    return (
        <div className="flex min-h-screen flex-col bg-paper">
            <Navbar />
            <main className="mx-auto w-full max-w-7xl flex-grow px-5 py-12 sm:px-8 lg:py-16">
                <h1 className="display max-w-3xl text-4xl sm:text-5xl">Your investment recommendation</h1>

                {/* Final Decision / Best Option Section */}
                {bestOption && (
                    <section className="relative mt-10 overflow-hidden rounded-[28px] bg-ink p-7 text-paper sm:p-10">
                        <p className="text-sm font-medium text-paper/60">Your best option</p>
                        <p className="display mt-3 max-w-4xl text-2xl leading-snug sm:text-3xl">
                            {bestOption.recommendation}
                        </p>
                        <div className="mt-8 grid gap-8 border-t border-white/15 pt-8 md:grid-cols-2">
                            <div>
                                <h2 className="text-sm font-semibold text-paper/60">How the options compare</h2>
                                <p className="mt-2 leading-relaxed text-paper/85">{bestOption.comparison}</p>
                            </div>
                            <div>
                                <h2 className="text-sm font-semibold text-paper/60">Suggested diversified plan</h2>
                                <p className="mt-2 leading-relaxed text-paper/85">{bestOption.diversified_plan}</p>
                            </div>
                        </div>
                    </section>
                )}

                <h2 className="mt-14 text-xl font-semibold">Every option we compared</h2>
                <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {/* Real Estate Section */}
                    {realEstate?.map((area, index) => (
                        <OptionCard key={index} tone="property" title={area.area} pros={area.pros} cons={area.cons} renderFeatures={renderFeatures}>
                            <Fact label="Apartment size">{area.apartment_size}</Fact>
                            <Fact label="Neighbourhoods">{area.neighbourhoods}</Fact>
                            <Fact label="Potential earnings">{area.potential_earnings}</Fact>
                        </OptionCard>
                    ))}

                    {/* Gold Section */}
                    {gold && (
                        <OptionCard tone="gold" title="Gold" pros={gold.pros} cons={gold.cons} renderFeatures={renderFeatures}>
                            <Fact label="Return range">{gold.return_range}</Fact>
                            <Fact label="Potential earnings">{gold.potential_earnings}</Fact>
                            <Fact label="Liquidity">{gold.liquidity}</Fact>
                            <Fact label="Risk level">{gold.risk_level}</Fact>
                        </OptionCard>
                    )}

                    {/* USD Section */}
                    {usd && (
                        <OptionCard tone="usd" title="USD" pros={usd.pros} cons={usd.cons} renderFeatures={renderFeatures}>
                            <Fact label="Return range">{usd.return_range}</Fact>
                            <Fact label="Potential earnings">{usd.potential_earnings}</Fact>
                            <Fact label="Liquidity">{usd.liquidity}</Fact>
                            <Fact label="Risk level">{usd.risk_level}</Fact>
                        </OptionCard>
                    )}
                </div>

                <Link to="/investment" className="btn btn-ghost mt-12">
                    Change my answers
                </Link>
            </main>
            <Footer />
        </div>
    );
};

export default InvestmentResultPage;
