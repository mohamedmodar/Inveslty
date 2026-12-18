import React from 'react';
import Navbar from './Navbar';
import SkylineMark from './SkylineMark';

// Shared frame for sign in / sign up: ink panel with the skyline on the left,
// the form on the right. Collapses to the form alone on small screens.
export default function AuthLayout({ title, intro, aside, children }) {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />
      <main className="flex flex-grow items-stretch justify-center px-5 py-10 sm:px-8 lg:py-14">
        <div className="grid w-full max-w-5xl overflow-hidden rounded-[28px] bg-white ring-1 ring-line lg:grid-cols-2">
          <div className="relative hidden flex-col justify-between overflow-hidden bg-ink p-10 text-paper lg:flex">
            <div>
              <p className="display text-4xl leading-tight">{aside.title}</p>
              <p className="mt-4 max-w-xs leading-relaxed text-paper/70">{aside.body}</p>
            </div>
            <SkylineMark className="mt-10 h-40 w-full text-paper/20" highlight="San Stefano" />
          </div>
          <div className="p-7 sm:p-10">
            <h1 className="display text-3xl sm:text-4xl">{title}</h1>
            {intro && <p className="mt-3 text-ink-soft">{intro}</p>}
            <div className="mt-8">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
