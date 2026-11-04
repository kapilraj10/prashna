import React, { useState } from "react";

const Navbar = () => {
  const [open, setOpen] = useState(false);

  return (
    <header className="bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500">
      <div className="max-w-7xl mx-auto px-6">
        <nav className="flex items-center justify-between h-20 relative">
          {/* logo */}
          <a href="/" className="text-white text-3xl font-extrabold">
            Prashna
          </a>

          {/* desktop links */}
          <div className="hidden md:flex items-center space-x-8">
            <a href="#se" className="text-white font-medium hover:opacity-90 transition">
              About
            </a>
            <a href="#" className="text-white font-medium hover:opacity-90 transition">
              Services
            </a>
            <a href="#" className="text-white font-medium hover:opacity-90 transition">
              Our Work
            </a>
            <a
              href="#"
              className="px-6 py-2 bg-[#072427] bg-opacity-95 text-white rounded-full font-semibold shadow-lg hover:scale-105 transform transition"
            >
              Enrol Now
            </a>
          </div>

          {/* mobile button */}
          <button
            className="md:hidden p-2 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-white/50"
            aria-controls="mobile-menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? (
              
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>

          {open && (
            <div
              id="mobile-menu"
              className="fixed inset-0 z-40 md:hidden"
              aria-hidden={!open}
            >
              <button
                className="absolute inset-0 bg-black/40"
                aria-hidden="true"
                onClick={() => setOpen(false)}
              />
              <div className="absolute right-0 top-0 h-full w-11/12 max-w-xs bg-white/5 backdrop-blur-sm p-6 shadow-xl">
                <div className="flex items-center justify-between mb-6">
                  <a href="/" className="text-white text-2xl font-extrabold" onClick={() => setOpen(false)}>
                    Prashna
                  </a>
                  <button
                    className="text-white px-3 py-1 rounded-md bg-white/8 hover:bg-white/12"
                    onClick={() => setOpen(false)}
                    aria-label="Close menu"
                  >
                    Cancel
                  </button>
                </div>

                <nav className="flex flex-col space-y-3">
                  <a
                    href="#"
                    className="text-white font-medium px-2 py-2 rounded hover:bg-white/5"
                    onClick={() => setOpen(false)}
                  >
                    About
                  </a>
                  <a
                    href="#"
                    className="text-white font-medium px-2 py-2 rounded hover:bg-white/5"
                    onClick={() => setOpen(false)}
                  >
                    Services
                  </a>
                  <a
                    href="#"
                    className="text-white font-medium px-2 py-2 rounded hover:bg-white/5"
                    onClick={() => setOpen(false)}
                  >
                    Our Work
                  </a>
                  <a
                    href="#"
                    className="mt-2 text-center px-4 py-2 bg-[#072427] text-white rounded-full font-semibold shadow-md hover:opacity-95"
                    onClick={() => setOpen(false)}
                  >
                    Enrol Now
                  </a>
                </nav>
              </div>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;