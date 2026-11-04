import React from 'react'
import './App.css'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Testimonial from './components/Testimonial'
import Course from './components/Course'
import App1 from './components/App'
import Footer from './components/Footer'

const App = () => {
  return (
    <div className="app-container">
      <Navbar />
      <Hero />
      <Testimonial />
      <Course />
      <App1 />
      <Footer />
    </div>
  )
}

export default App
