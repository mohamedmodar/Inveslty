import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from './Navbar';
import Footer from './Footer';
import SkylineMark from './SkylineMark';

const ResultPage = () => {
  const location = useLocation();
  const { prediction, error } = location.state || {};

  const formatPrice = (price) => {
    if (!price) return 'N/A';
    return new Intl.NumberFormat('en-EG', {
      style: 'currency',
      currency: 'EGP',
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />

      <main className="flex flex-grow items-center justify-center px-5 py-14 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-3xl overflow-hidden rounded-[28px] bg-white ring-1 ring-line"
        >
          {error ? (
            <div className="p-8 sm:p-12">
              <h1 className="display text-3xl sm:text-4xl">We couldn’t estimate this apartment</h1>
              <p className="mt-4 text-lg text-ink-soft">
                Check the details you entered and try again.
              </p>
              <p className="alert alert-error mt-6">
                <strong>Error:</strong> {error}
              </p>
            </div>
          ) : (
            <>
              <div className="p-8 sm:p-12">
                <p className="text-lg text-ink-soft">Estimated price</p>
                <motion.p
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="display num mt-3 origin-left break-words text-[2.6rem] text-brand-deep sm:text-6xl md:text-7xl"
                >
                  {formatPrice(prediction)}
                </motion.p>
                <p className="mt-6 max-w-lg text-ink-soft">
                  This estimate is based on the details you entered and current market data. Actual
                  sale prices may vary.
                </p>
              </div>
              <SkylineMark className="h-20 w-full text-brand/15" />
            </>
          )}
          <div className="flex flex-wrap gap-3 border-t border-line bg-paper/60 px-8 py-6 sm:px-12">
            <Link to="/sell" className="btn btn-primary">
              {error ? 'Try again' : 'Estimate another apartment'}
            </Link>
            <Link to="/" className="btn btn-ghost">
              Back to home
            </Link>
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
};

export default ResultPage;
