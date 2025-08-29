import React from 'react';
import AppStore from '../assets/images/Vector.png';
import GoogleStore from '../assets/images/Group 8.png';

const App = () => {
  return (
    <section className="bg-white py-20">
      <div className="max-w-5xl mx-auto px-6 text-center">
        <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4">Get our App</h2>
        <p className="text-slate-600 mb-10">You can use our App for better experience on smartphones</p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <a
            href="#"
            className="app-btn"
            aria-label="Download on the App Store"
          >
            <img src={AppStore} alt="App Store" loading="lazy" />
            <span>App Store</span>
          </a>

          <a
            href="#"
            className="app-btn"
            aria-label="Get it on Google Play"
          >
            <img src={GoogleStore} alt="Google Play" loading="lazy" />
            <span>Google Play</span>
          </a>
        </div>
      </div>
    </section>
  );
};

export default App;