import React, { useState } from 'react';
import mohamedImage from '../assets/mohamed.JPG';
import hossamImage from '../assets/hossam.jpg';
import youssefImage from '../assets/youssef.jpg';
import mohnadImage from '../assets/mohnad.jpg';
import robertImage from '../assets/robert.jpg';
import Navbar from './Navbar';
import Footer from './Footer';
import SkylineMark from './SkylineMark';

const AboutUs = () => {
  const [hoveredCard, setHoveredCard] = useState(null);

  const teamMembers = [
    {
      name: "Mohamed Ibrahem",
      id: "20221460183",
      role: "Team Leader & Software Engineer",
      image: mohamedImage,
      linkedin: "#",
      github: "#"
    },
    {
      name: "Hossam Ali",
      id: "20221468640",
      role: "ML Engineer",
      image: hossamImage,
      linkedin: "#",
      github: "#"
    },
    {
      name: "Youssef Ashraf",
      id: "20221460263",
      role: "Data Analyst",
      image: youssefImage,
      linkedin: "#",
      github: "#"
    },
    {
      name: "Mohanad Kasheir",
      id: "20221372697",
      role: "Data Analyst",
      image: mohnadImage,
      linkedin: "#",
      github: "#"
    },
    {
      name: "Robert Nagy",
      id: "20221445710",
      role: "Data Scientist",
      image: robertImage,
      linkedin: "#",
      github: "#"
    }
  ];

  const values = [
    { title: "Innovation", description: "Price models and AI advice built for one city, instead of generic national averages." },
    { title: "Trust", description: "Every recommendation shows its pros, cons and risk, so you can check our reasoning." },
    { title: "Growth", description: "Help for first-time investors as much as for people managing a portfolio." },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />

      <main className="flex-grow">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-16 pt-14 sm:px-8 lg:grid-cols-12 lg:pt-20">
            <div className="lg:col-span-7">
              <h1 className="display text-5xl sm:text-6xl">About Investly</h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
                Investly started as our graduation project: a way for people in Alexandria to compare
                property, gold and US dollars with real local data instead of guesswork.
              </p>
            </div>
            <div className="flex items-end lg:col-span-5">
              <SkylineMark className="h-32 w-full text-ink/15 sm:h-40" highlight="San Stefano" />
            </div>
          </div>
          <div className="shoreline" />
        </section>

        {/* Mission */}
        <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="display text-3xl sm:text-4xl">Our mission</h2>
          </div>
          <p className="text-lg leading-relaxed text-ink-soft lg:col-span-7">
            We combine data science with financial know-how to help investors make informed decisions.
            Our price model is trained on Alexandria listings, and our advice weighs every option
            against your own goals, budget and appetite for risk.
          </p>

          <dl className="grid gap-px overflow-hidden rounded-[20px] bg-line ring-1 ring-line sm:grid-cols-3 lg:col-span-12">
            {values.map((item) => (
              <div key={item.title} className="bg-white p-7">
                <dt className="display-condensed text-2xl text-brand-deep">{item.title}</dt>
                <dd className="mt-2 leading-relaxed text-ink-soft">{item.description}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Team */}
        <section className="border-t border-line bg-white py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <h2 className="display text-3xl sm:text-4xl">The team</h2>
            <p className="mt-3 max-w-xl text-ink-soft">Five students, one city, and a lot of price data.</p>

            <ul className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
              {teamMembers.map((member, index) => (
                <li
                  key={member.id}
                  className="group"
                  onMouseEnter={() => setHoveredCard(index)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-paper-deep">
                    <img
                      src={member.image}
                      alt={member.name}
                      loading="lazy"
                      className={`h-full w-full object-cover transition-transform duration-500 ${hoveredCard === index ? 'scale-105' : ''}`}
                    />
                    <div className="absolute inset-x-0 bottom-0 flex justify-center gap-4 bg-gradient-to-t from-ink/80 to-transparent pb-4 pt-12 text-paper opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100">
                      <a href={member.linkedin} aria-label={`${member.name} on LinkedIn`} className="hover:text-brand-tint">
                        <i className="fab fa-linkedin text-2xl"></i>
                      </a>
                      <a href={member.github} aria-label={`${member.name} on GitHub`} className="hover:text-brand-tint">
                        <i className="fab fa-github text-2xl"></i>
                      </a>
                    </div>
                  </div>
                  <p className="mt-4 font-semibold">{member.name}</p>
                  <p className="text-sm text-ink-soft">{member.role}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default AboutUs;
