import { useState } from 'react'
import {
  ArrowUpRight,
  ArrowRight,
  Mail,
  Menu,
  X,
  Feather,
  Stamp,
  Heart,
} from 'lucide-react'
import './App.css'

function App() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <main>
      {/* Navigation */}
      <nav className="navbar">
        <a href="#" className="logo">
          POSTMARKED<span>.</span>
        </a>

        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <a href="#about" onClick={() => setMenuOpen(false)}>OUR LITTLE POST OFFICE</a>
          <a href="#how-it-works" onClick={() => setMenuOpen(false)}>HOW IT WORKS</a>
          <a href="#mailbox" onClick={() => setMenuOpen(false)}>YOUR MAILBOX</a>
        </div>

        <a href="#write" className="nav-button">
          SEND SOMETHING <ArrowUpRight size={14} />
        </a>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </nav>

      {/* Hero */}
      <section className="hero" id="about">
        <div className="hero-content">
          <span className="eyebrow">
            <span className="eyebrow-line"></span>
            AN INDEPENDENT POSTAL SERVICE
            <span className="eyebrow-line"></span>
          </span>

          <h1>
            Some things
            <br />
            deserve more than
            <br />
            <em>a text message.</em>
          </h1>

          <p className="hero-description">
            A photograph. A few words. A little piece of someone,
            sent your way. Rediscover the joy of receiving something
            made just for you.
          </p>

          <a href="#write" className="primary-button">
            Write a postcard <ArrowUpRight size={17} />
          </a>

          <span className="hero-note">
            NO OCCASION NECESSARY. JUST BECAUSE.
          </span>
        </div>

        {/* Postcard illustration */}
        <div className="hero-art">
          <div className="art-decoration decoration-one">✳</div>
          <div className="art-decoration decoration-two">✳</div>

          <div className="postcard">
            <div className="postcard-image">
              <div className="image-caption">A little piece of somewhere.</div>
            </div>

            <div className="postcard-bottom">
              <div className="postcard-message">
                <span className="handwriting">Wish you were here.</span>
                <span className="postcard-subtext">WITH LOVE, ALWAYS.</span>
              </div>

              <div className="postcard-stamp">
                <div className="stamp-inner">
                  <span>PM</span>
                  <small>2026</small>
                </div>
              </div>
            </div>

            <div className="postcard-postmark">
              <span>POSTMARKED</span>
              <span>EST. 2026</span>
            </div>
          </div>

          <span className="art-caption">
            FIG. 001 — A POSTCARD, WAITING TO BE SENT
          </span>
        </div>
      </section>

      {/* Divider */}
      <div className="section-divider">
        <span>✳</span>
        <span>LETTERS ARE LITTLE TIME MACHINES</span>
        <span>✳</span>
      </div>

      {/* Introduction */}
      <section className="intro-section" id="how-it-works">
        <div className="intro-label">
          <span>01 / THE IDEA</span>
          <Feather size={20} />
        </div>

        <div className="intro-content">
          <h2>
            The internet moves fast.
            <br />
            <em>Let's send something that stays.</em>
          </h2>

          <p>
            Somewhere along the way, we stopped sending postcards.
            We replaced handwritten notes with quick messages and
            thoughtful gestures with notifications.
          </p>

          <p>
            POSTMARKED is a little attempt to bring some of that
            feeling back. A place to create something personal,
            send it to someone and give them something to keep.
          </p>
        </div>
      </section>

      {/* How it works */}
      <section className="steps-section">
        <div className="steps-heading">
          <span className="eyebrow">02 / THE PROCESS</span>
          <h2>Quite simple, really.</h2>
        </div>

        <div className="steps-grid">
          <article className="step">
            <div className="step-icon"><Feather /></div>
            <span className="step-number">01</span>
            <h3>Make it yours.</h3>
            <p>Choose a photograph, write a little something and make a postcard worth keeping.</p>
          </article>

          <article className="step">
            <div className="step-icon"><Stamp /></div>
            <span className="step-number">02</span>
            <h3>Send it away.</h3>
            <p>Address it to someone special. Add a stamp and send your little creation on its way.</p>
          </article>

          <article className="step">
            <div className="step-icon"><Mail /></div>
            <span className="step-number">03</span>
            <h3>Let it arrive.</h3>
            <p>Your friend receives a little surprise in their mailbox, ready to be opened and kept.</p>
          </article>
        </div>
      </section>

      {/* Mailbox */}
      <section className="mailbox-section" id="mailbox">
        <div className="mailbox-copy">
          <span className="eyebrow">03 / THE MAILBOX</span>
          <h2>
            Something might
            <br />
            be <em>waiting for you.</em>
          </h2>
          <p>
            Every good post office needs a mailbox.
            Yours is just around the corner.
          </p>

          <a href="#write" className="secondary-button">
            Find your mailbox <ArrowRight size={16} />
          </a>
        </div>

        <div className="mailbox-illustration">
          <div className="mailbox-top">
            <Heart size={17} />
          </div>
          <div className="mailbox-body">
            <div className="mailbox-slot"></div>
            <span>POST</span>
          </div>
          <div className="mailbox-foot"></div>
          <span className="mailbox-caption">A PLACE FOR YOUR LITTLE SOMETHINGS.</span>
        </div>
      </section>

      {/* Closing */}
      <section className="closing-section" id="write">
        <span className="closing-star">✳</span>
        <span className="eyebrow">A LITTLE REMINDER</span>

        <h2>
          Someone would love
          <br />
          to hear from you.
        </h2>

        <a href="mailto:" className="primary-button closing-button">
          Send something thoughtful <ArrowUpRight size={17} />
        </a>

        <span className="closing-note">MADE FOR THE PEOPLE WE HOLD DEAR.</span>
      </section>

      {/* Footer */}
      <footer className="footer">
        <a href="#" className="logo">POSTMARKED<span>.</span></a>

        <span className="footer-middle">
          SOME THINGS ARE WORTH KEEPING.
        </span>

        <span className="footer-right">
          NAIROBI · EST. 2026
        </span>
      </footer>
    </main>
  )
}

export default App