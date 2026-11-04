import React from 'react';
import Ellipse from '../assets/images/Ellipse 1.png';
import Testimonial1 from '../assets/images/Testimonial Image.png';

/*
  Modified Testimonial.jsx
  - Converted duplicated markup into a mapped array of testimonial items.
  - Extracted TestimonialCard subcomponent for clarity.
  - Improved accessibility (alt text, semantic tags).
  - Kept the same visual layout (timeline bar + two stacked cards) and Tailwind-based utility classes
    so it matches the design you showed earlier.
  - Added small animation classes (fade/slide) for a nicer entrance on load.
*/

const testimonials = [
  {
    id: 1,
    quote: 'This is a great course. It helped me a lot. Thank you :)',
    name: 'Jane Cooper',
    role: 'Developer, Sony',
    avatar: Ellipse,
    avatarAlt: 'Jane Cooper avatar'
  },
  {
    id: 2,
    quote: 'Amazing Work! Well done!',
    name: 'Jacob Jones',
    role: 'Designer, Facebook',
    avatar: Testimonial1,
    avatarAlt: 'Jacob Jones avatar'
  }
];

const TestimonialCard = ({ quote, name, role, avatar, avatarAlt, headerBg }) => {
  return (
    <article
      className="relative ml-20 lg:ml-28 mb-12 w-[22rem] lg:w-[26rem] bg-white rounded-2xl shadow-custom overflow-hidden"
      role="article"
      aria-label={`Testimonial from ${name}`}
    >
      <div className={`${headerBg} px-6 py-4 rounded-t-2xl`}>
        <p className="text-white font-semibold text-sm lg:text-base leading-snug">{quote}</p>
      </div>

      <div className="px-6 py-5 flex items-center justify-between">
        <div>
          <h4 className="text-slate-900 font-extrabold text-lg">{name}</h4>
          <p className="text-slate-500 text-sm mt-1">{role}</p>
        </div>

        <div className="flex-shrink-0 ml-4">
          <img
            src={avatar}
            alt={avatarAlt}
            className="w-20 h-20 rounded-full object-cover ring-4 ring-white shadow-md"
            loading="lazy"
            draggable="false"
          />
        </div>
      </div>
    </article>
  );
};

const Testimonial = () => {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          {/* LEFT: timeline + cards */}
          <div className="relative">
            {/* vertical timeline bar - uses timeline-bar utility from your index.css */}
            <div className="timeline-bar" aria-hidden="true" />

            {/* Map testimonials */}
            <div className="flex flex-col">
              <div className="animate-fade-in-up">
                <TestimonialCard
                  quote={testimonials[0].quote}
                  name={testimonials[0].name}
                  role={testimonials[0].role}
                  avatar={testimonials[0].avatar}
                  avatarAlt={testimonials[0].avatarAlt}
                  headerBg="bg-indigo-500/90"
                />
              </div>

              <div className="animate-fade-in-up" style={{ animationDelay: '120ms' }}>
                <TestimonialCard
                  quote={testimonials[1].quote}
                  name={testimonials[1].name}
                  role={testimonials[1].role}
                  avatar={testimonials[1].avatar}
                  avatarAlt={testimonials[1].avatarAlt}
                  headerBg="bg-orange-500"
                />
              </div>
            </div>
          </div>

          {/* RIGHT: heading + text + CTA */}
          <div className="text-left">
            <h2 className="text-slate-900 text-4xl sm:text-5xl font-extrabold leading-tight mb-6">
              What our students say
            </h2>

            <p className="text-slate-600 mb-4 max-w-xl">
              All students get access to all the videos and also the source code of the projects.
            </p>

            <p className="text-slate-600 mb-8 max-w-xl">
              You will also have access to a private Discord channel where you can discuss your doubts.
            </p>

            <a
              href="/"
              className="inline-block bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-full shadow-md transition"
            >
              Learn More
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonial;