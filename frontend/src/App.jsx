import { useEffect, useRef } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import BackToTop from './components/BackToTop.jsx'
import WhatsAppFloat from './components/WhatsAppFloat.jsx'
import Home from './pages/Home.jsx'
import Treks from './pages/Treks.jsx'
import TrekDetail from './pages/TrekDetail.jsx'
import { Regions, Activities, ActivityDetail } from './pages/Groups.jsx'
import { Blog, BlogPost } from './pages/Blog.jsx'
import { About, Team } from './pages/About.jsx'
import Reviews from './pages/Reviews.jsx'
import { Gallery, Faq } from './pages/Gallery.jsx'
import { Contact, Book } from './pages/Contact.jsx'
import CustomPage from './pages/CustomPage.jsx'
import { post } from './api.js'

export default function App() {
  const { pathname, hash } = useLocation()
  const first = useRef(true)
  const prevPath = useRef(pathname)

  useEffect(() => {
    const stayingInRegions = prevPath.current.startsWith('/regions') && pathname.startsWith('/regions')
    prevPath.current = pathname
    const target = hash ? document.getElementById(hash.slice(1)) : null
    if (target) target.scrollIntoView()
    else if (!stayingInRegions) window.scrollTo(0, 0)
  }, [pathname, hash])

  // Anonymous page-view counter for the dashboard (no cookies). Only the first page of a visit carries the referrer.
  useEffect(() => {
    let referrer = ''
    if (first.current) { first.current = false; try { if (document.referrer && new URL(document.referrer).host !== window.location.host) referrer = document.referrer } catch { /* ignore */ } }
    post('/track', { path: pathname, referrer }).catch(() => {})
  }, [pathname])

  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Navbar />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/treks" element={<Treks />} />
          <Route path="/treks/:slug" element={<TrekDetail />} />
          <Route path="/regions" element={<Regions />} />
          <Route path="/regions/:slug" element={<Regions />} />
          <Route path="/activities" element={<Activities />} />
          <Route path="/activities/:slug" element={<ActivityDetail />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/about" element={<About />} />
          <Route path="/team" element={<Team />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/book" element={<Book />} />
          <Route path="/:slug" element={<CustomPage />} />
          <Route path="*" element={<CustomPage />} />
        </Routes>
      </main>
      <Footer />
      <WhatsAppFloat />
      <BackToTop />
    </>
  )
}
