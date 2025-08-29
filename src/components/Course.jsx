import React from 'react';
import Course1 from '../assets/images/Rectangle 7.png';
import Course2 from '../assets/images/Rectangle 7.jpg';

const courses = [
  {
    id: 1,
    image: Course1,
    title: 'Game Design Essentials',
    duration: '8 Hrs',
  },
  {
    id: 2,
    image: Course2,
    title: 'Unity Game Engine Fundamentals',
    duration: '8 Hrs',
  },
];

const CourseCard = ({ image, title, duration }) => (
  <article className="bg-white rounded-2xl shadow-lg overflow-hidden transform transition hover:-translate-y-2">
    <div className="w-full h-48 sm:h-56 md:h-64 overflow-hidden">
      <img
        src={image}
        alt={title}
        className="w-full h-full object-cover block"
        draggable="false"
      />
    </div>

    <div className="px-6 py-5 md:px-8 md:py-6 flex items-center justify-between">
      <h3 className="text-slate-900 font-extrabold text-lg md:text-xl leading-tight">
        {title}
      </h3>

      <div className="flex items-center gap-2 text-slate-700 text-sm md:text-base">
        {/* Clock icon */}
        <svg className="w-5 h-5 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3M12 6a6 6 0 100 12 6 6 0 000-12z"></path>
        </svg>
        <span className="font-medium">{duration}</span>
      </div>
    </div>
  </article>
);

const Course = () => {
  return (
    <section className="bg-gradient-to-b from-indigo-600 via-violet-600 to-indigo-900 py-20">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-center text-white text-4xl sm:text-5xl font-extrabold mb-12">Our Courses</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {courses.map((c) => (
            <CourseCard key={c.id} image={c.image} title={c.title} duration={c.duration} />
          ))}
        </div>

        <div className="mt-10 flex justify-center md:justify-end">
          <a
            href="/"
            className="inline-block bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-full shadow-lg transition"
          >
            View All Courses
          </a>
        </div>
      </div>
    </section>
  );
};

export default Course;