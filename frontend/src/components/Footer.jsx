import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="mt-auto bg-ink text-paper">
    <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-10 pt-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
      <div>
        <p className="display text-3xl sm:text-4xl">investly</p>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-paper/70">
          Property, gold and dollar insight for Alexandria, built on district price data and a
          price model trained on local listings.
        </p>
      </div>
      <div>
        <p className="mb-3 text-sm font-semibold text-paper/50">Use Investly</p>
        <ul className="space-y-2 text-sm">
          <li><Link className="hover:text-brand-tint" to="/investment">Get investment advice</Link></li>
          <li><Link className="hover:text-brand-tint" to="/sell">Estimate an apartment price</Link></li>
          <li><Link className="hover:text-brand-tint" to="/community">Community</Link></li>
        </ul>
      </div>
      <div>
        <p className="mb-3 text-sm font-semibold text-paper/50">Company</p>
        <ul className="space-y-2 text-sm">
          <li><Link className="hover:text-brand-tint" to="/about-us">About us</Link></li>
          <li><Link className="hover:text-brand-tint" to="/signin">Sign in</Link></li>
          <li><Link className="hover:text-brand-tint" to="/signup">Create an account</Link></li>
        </ul>
      </div>
    </div>
    <div className="border-t border-white/10">
      <p className="mx-auto max-w-7xl px-5 py-5 text-xs text-paper/50 sm:px-8">
        &copy; {new Date().getFullYear()} Investly Alexandria. Estimates are guidance, not financial advice.
      </p>
    </div>
  </footer>
);

export default Footer;
