import React from 'react';
import heroImg from '../assets/images/hero-image.png';
import ratingImg from '../assets/images/emojione_star.svg';

const Hero = () => {
  return (
    <section className="relative overflow-visible bg-gradient-to-b from-indigo-600 via-violet-600 to-indigo-900">
      <div className="max-w-7xl mx-auto px-6 py-20 lg:py-28">
        <div className="flex flex-col lg:flex-row items-center gap-12">
          {/* Left column */}
          <div className="w-full lg:w-1/2 text-center lg:text-left">
            <h1 className="text-white text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight">
              Learn the art of
              <br />
              <span className="block">Game Dev</span>
            </h1>

            <p className="mt-6 text-white/80 max-w-xl mx-auto lg:mx-0 text-sm sm:text-base">
              This is a comprehensive course on Game Development. You will learn everything from
              generating an idea to publishing your games to different platforms.
            </p>

            <a
              href="/enrol"
              className="inline-flex items-center gap-3 mt-8 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-5 py-3 rounded-full shadow-lg transition-transform transform hover:scale-[1.02]"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v14M5 12h14" />
              </svg>
              Enrol Now
            </a>
          </div>

          {/* Right column (image + cards) */}
          <div className="w-full lg:w-1/2 flex justify-center lg:justify-end relative">
            {/* Image wrapper: use negative bottom margin on large screens to remove any visible artifact at the image bottom.
                Also add a lightweight mask as a fallback to gently hide any thin white band coming from the asset. */}
            <div className="relative z-10 self-end -mb-6 lg:-mb-0">
              <img
                src={heroImg}
                alt="Student holding books"
                className="hero-img w-[260px] sm:w-[320px] md:w-[380px] lg:w-[520px] object-contain block"
                draggable="false"
              />
            </div>

            {/* Achievement cards on large screens (positioned to the right of the image so they don't cover the face) */}
            <div className="hidden lg:block">
              {/* Students Enrolled */}
              <div className="absolute z-20 top-12 left-[62%] transform translate-x-6">
                <div className="relative">
                  <div className="absolute -inset-0.5 rounded-2xl bg-indigo-800/90 translate-x-3 translate-y-3"></div>

                  <div className="relative z-10 bg-white rounded-2xl px-8 py-5 shadow-xl w-56 text-center">
                    <h3 className="text-2xl font-extrabold text-indigo-900">32k</h3>
                    <p className="text-sm text-indigo-700 mt-1">Students Enrolled</p>
                  </div>
                </div>
              </div>

              {/* Overall Rating */}
              <div className="absolute z-20 top-56 left-[62%] transform translate-x-6">
                <div className="relative">
                  <div className="absolute -inset-0.5 rounded-2xl bg-indigo-800/90 translate-x-3 translate-y-3"></div>

                  <div className="relative z-10 bg-white rounded-2xl px-6 py-4 shadow-xl w-44 text-center">
                    <div className="flex items-center justify-center gap-3">
                      <h3 className="text-2xl font-extrabold text-indigo-900">4.7</h3>
                      <img src={ratingImg} alt="star" className="w-5 h-5" />
                    </div>
                    <p className="text-sm text-indigo-700 mt-1">Overall Rating</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Achievement cards for small screens (stacked below content) */}
            <div className="flex flex-col gap-4 w-full lg:hidden mt-6 items-center">
              <div className="relative">
                <div className="absolute -right-2 -bottom-2 w-full h-full rounded-2xl bg-indigo-800/90 transform translate-x-1 translate-y-1"></div>
                <div className="relative z-10 bg-white rounded-2xl px-6 py-4 shadow-md w-64 text-center">
                  <h3 className="text-xl font-extrabold text-indigo-900">32k</h3>
                  <p className="text-sm text-indigo-700 mt-1">Students Enrolled</p>
                </div>
              </div>

              <div className="relative">
                <div className="absolute -right-2 -bottom-2 w-full h-full rounded-2xl bg-indigo-800/90 transform translate-x-1 translate-y-1"></div>
                <div className="relative z-10 bg-white rounded-2xl px-6 py-4 shadow-md w-56 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <h3 className="text-xl font-extrabold text-indigo-900">4.7</h3>
                    <img src={ratingImg} alt="star" className="w-5 h-5" />
                  </div>
                  <p className="text-sm text-indigo-700 mt-1">Overall Rating</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;