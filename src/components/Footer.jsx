import React from 'react';
import facebook from '../assets/images/Vector (1).png';
import instagram from '../assets/images/Vector (2).png';

const Footer = () => {
  const handleSubmit = (e) => {
    e.preventDefault();
    // placeholder: wire this to your subscribe handler / API
    // e.target.email.value contains the entered email
    console.log('subscribe:', e.target.email.value);
    e.target.reset();
  };

  return (
    <footer className="bg-slate-900 text-slate-200">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Quick Links */}
          <div>
            <h3 className="text-orange-400 font-semibold mb-6">Quick Links</h3>
            <ul className="space-y-4">
              <li>
                <a href="/" className="text-slate-200 hover:text-white transition">About Us</a>
              </li>
              <li>
                <a href="/" className="text-slate-200 hover:text-white transition">Contact Us</a>
              </li>
              <li>
                <a href="/" className="text-slate-200 hover:text-white transition">Privacy Policy</a>
              </li>
              <li>
                <a href="/" className="text-slate-200 hover:text-white transition">Terms &amp; Conditions</a>
              </li>
            </ul>
          </div>

          {/* Courses / Links */}
          <div>
            <h3 className="text-orange-400 font-semibold mb-6">Courses</h3>
            <ul className="space-y-4">
              <li>
                <a href="/" className="text-slate-200 hover:text-white transition">Log In</a>
              </li>
              <li>
                <a href="/" className="text-slate-200 hover:text-white transition">Download</a>
              </li>
              <li>
                <a href="/" className="text-slate-200 hover:text-white transition">All Courses</a>
              </li>
            </ul>
          </div>

          {/* Contact / Social / Subscribe */}
          <div>
            <h3 className="text-orange-400 font-semibold mb-6">Contact Us</h3>

            <p className="text-slate-300 mb-4">contact@gmail.com</p>

            <div className="flex items-center gap-4 mb-6">
              <a href="/" className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-slate-800 hover:bg-slate-700 transition" aria-label="Facebook">
                <img src={facebook} alt="Facebook" className="w-5 h-5" />
              </a>

              <a href="/" className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-slate-800 hover:bg-slate-700 transition" aria-label="Instagram">
                <img src={instagram} alt="Instagram" className="w-5 h-5" />
              </a>
            </div>

            <form onSubmit={handleSubmit} className="flex items-center gap-3">
              <label htmlFor="footer-email" className="sr-only">Email address</label>
              <input
                id="footer-email"
                name="email"
                type="email"
                required
                placeholder="Email Address"
                className="flex-1 min-w-0 px-4 py-3 rounded-full bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-400"
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-slate-800 hover:bg-slate-700 text-white font-medium transition"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-800 pt-6">
          <p className="text-sm text-slate-400">
            This website is developed by Kapil © 2025
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;