import React, { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { MdEmail } from 'react-icons/md'
import { SiGooglescholar } from 'react-icons/si'
import { FaLinkedin } from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'
import { useTheme } from '../ThemeContext'
import VineFrame from '../components/VineFrame'
import { VineUnderline } from '../components/Navigation'

// a text link at the bottom of a section, underlined with the same little vine
// as the active nav tab; hovering (or keyboard focus) grows it in again
function SectionLink({ href, onClick, children }) {
  const ref = useRef(null)
  const [width, setWidth] = useState(0)
  const [growKey, setGrowKey] = useState(0)
  // track the label's width (it changes once the handwritten font loads)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setWidth(el.offsetWidth)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const regrow = () => setGrowKey((k) => k + 1)
  const props = { onMouseEnter: regrow, onFocus: regrow }
  const inner = (
    <>
      <span ref={ref} className="nav-link-label">{children}</span>
      {width > 0 && <VineUnderline key={growKey} width={width} />}
    </>
  )
  return (
    <p className="section-sublink">
      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{inner}</a>
      ) : (
        <button type="button" onClick={onClick} {...props}>{inner}</button>
      )}
    </p>
  )
}

const profileImageDark = 'https://i.imgur.com/mBJyrCwl.jpeg'
const profileImageLight = 'https://i.imgur.com/SYlwzyM.jpeg'

const SCRAMBLE_CHARS = 'abcdefghijklmnopqrstuvwxyz'

function useScramble(target, duration = 1400, trigger = 0) {
  const [text, setText] = useState('')

  useEffect(() => {
    let frame = 0
    const totalFrames = Math.floor(duration / 30)

    const tick = setInterval(() => {
      frame++
      const progress = frame / totalFrames
      setText(
        target.split('').map((char, i) => {
          if (char === ' ') return ' '
          if (i / target.length < progress * 1.4) return char
          return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]
        }).join('')
      )
      if (frame >= totalFrames) {
        setText(target)
        clearInterval(tick)
      }
    }, 30)

    return () => clearInterval(tick)
  }, [target, trigger])

  return text
}

// a little sprig drawn like the vines in the margins
function FlowerAccent({ className }) {
  const leaf = 'M0 0 C2.6 -3.2 6 -2.9 7.5 0 C6 2.9 2.6 3.2 0 0 Z'
  const leaves = [
    { x: 9.6, y: 21, r: -150 },
    { x: 11.2, y: 16, r: -30 },
    { x: 11.6, y: 11.4, r: -155 },
    { x: 13.4, y: 7.2, r: -40 },
  ]
  return (
    <span className={className} aria-hidden="true">
      <svg viewBox="0 0 24 28" className="accent-sprig">
        <path d="M8 27 C9 20 12.5 15 12 10 C11.8 7 13.5 4.5 15.5 3" className="vine-stem" />
        {leaves.map((l, i) => (
          <path key={i} d={leaf} transform={`translate(${l.x} ${l.y}) rotate(${l.r})`} className="vine-leaf" />
        ))}
        <circle cx="15.8" cy="2.8" r="1.6" className="vine-petal-2" />
      </svg>
    </span>
  )
}

// a tiny medal drawn in the same palette as the sprig, for awards:
// two leaf-green ribbon tails and a gold disc with a leaf on each side
function AwardAccent() {
  const leaf = 'M0 0 C2 -2.3 4.4 -2.1 5.4 0 C4.4 2.1 2 2.3 0 0 Z'
  return (
    <svg viewBox="0 0 24 26" className="award-accent" aria-hidden="true">
      <path d="M7 1 L11 1 L13.2 11 L10 12.5 Z" className="vine-leaf" />
      <path d="M17 1 L13 1 L10.8 11 L14 12.5 Z" className="vine-stem-fill" />
      <path d={leaf} transform="translate(6.6 19) rotate(200)" className="vine-leaf" />
      <path d={leaf} transform="translate(17.4 19) rotate(-20)" className="vine-leaf" />
      <circle cx="12" cy="17.5" r="6" className="vine-petal-2" />
      <circle cx="12" cy="17.5" r="3.6" className="vine-petal" />
      <circle cx="12" cy="17.5" r="1.5" className="vine-petal-4" />
    </svg>
  )
}

// the venue, linked to the conference's site when there is one (the click
// doesn't also open the paper's popup)
function Venue({ pub }) {
  if (!pub.venueUrl) return pub.venue
  return (
    <a href={pub.venueUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
      {pub.venue}
    </a>
  )
}

// a cafe's name, linked to it on google maps (like the venue links; the
// click doesn't also open the popup)
function PlaceName({ item }) {
  if (!item.mapUrl) return item.label
  return (
    <a className="place-link" href={item.mapUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
      {item.label}
    </a>
  )
}

function Award({ children }) {
  return (
    <span className="publication-award">
      <AwardAccent />
      {children}
    </span>
  )
}

function FadeIn({ children, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.55, ease: 'easeOut', delay }}
    >
      {children}
    </motion.div>
  )
}

function highlightAuthor(text) {
  const parts = text.split(/(dana feng\*?)/i)
  return parts.map((part, index) => {
    if (part.match(/^dana feng\*?$/i)) {
      return <span key={index} className="highlight-author">{part}</span>
    }
    return part
  })
}

const publications = [
  {
    title: 'reviewing how, not just what: prompt trail review for agentic ai-mediated software development',
    url: null,
    authors: 'dana feng*, bhada yun*, saurav banka, april yi wang',
    venue: 'chi 2027',
    venueUrl: 'https://chi2027.acm.org/',
    award: null,
    abstract: 'Every agentic coding session leaves behind a trail of prompts, decisions no pull request shows. In a formative study with 13 software professionals, we discovered potential use cases for prompt trail review (PTR) and a set of navigational challenges. We built two design probes, PTRS1, a plain trail viewer, and PTRS2, which added AI assistance and navigation, and examined them in a counterbalanced study with 20 engineers. Participants inspected the goals, delegation, and verification decisions behind code to formulate AI use and software engineering feedback, identify AI-steering practices, and verify consequential engineering decisions. Some valued summaries and the AI chat for orientation and clarification, while others raised information overload and preferred manual review, revealing diverse needs across understanding, learning, and examining AI-assisted work. We characterize PTR as an emerging review practice, contribute an empirical account of PTR’s perceived uses and interface tensions, and offer design implications for future PTR systems.'
  },
  {
    title: 'from junior to senior: allocating agency and navigating professional growth in agentic ai-mediated software engineering',
    url: 'https://programs.sigchi.org/chi/2026/program/content/222340',
    authors: 'dana feng*, bhada yun*, april yi wang',
    venue: 'chi 2026',
    venueUrl: 'https://chi2026.acm.org/',
    award: 'best paper honorable mention',
    abstract: 'Juniors enter as AI-natives, seniors adapted mid-career. AI is not just changing how engineers code-it is reshaping who holds agency across work and professional growth. We contribute junior-senior accounts on their usage of agentic AI through a three-phase mixed-methods study: ACTA combined with a Delphi process with 5 seniors, an AI-assisted debugging task with 10 juniors, and blind reviews of junior prompt histories by 5 more seniors. We found that agency in software engineering is primarily constrained by organizational policies rather than individual preferences, with experienced developers maintaining control through detailed delegation while novices struggle between over-reliance and cautious avoidance. Seniors leverage pre-AI foundational instincts to steer modern tools and possess valuable perspectives for mentoring juniors in their early AI-encouraged career development. From synthesis of results, we suggest three practices that focus on preserving agency in software engineering for coding, learning, and mentorship, especially as AI grows increasingly autonomous.'
  },
  {
    title: 'generative ai in knowledge work: design implications for data navigation and decision-making',
    url: 'https://programs.sigchi.org/chi/2025/program/content/188449',
    authors: 'bhada yun*, dana feng*, ace chen, afshin nikzad, niloufar salehi',
    venue: 'chi 2025',
    venueUrl: 'https://chi2025.acm.org/',
    award: 'best paper honorable mention',
    abstract: "Our study of 20 knowledge workers revealed a common challenge: the difficulty of synthesizing unstructured information scattered across multiple platforms to make informed decisions. Drawing on their vision of an ideal knowledge synthesis tool, we developed Yodeai, an AI-enabled system, to explore both the opportunities and limitations of AI in knowledge work. Through a user study with 16 product managers, we identified three key requirements for Generative AI in knowledge work: adaptable user control, transparent collaboration mechanisms, and the ability to integrate background knowledge with external information. However, we also found significant limitations, including overreliance on AI, user isolation, and contextual factors outside the AI's reach.As AI tools become increasingly prevalent in professional settings, we propose design principles that emphasize adaptability to diverse workflows, accountability in personal and collaborative contexts, and context- aware interoperability to guide the development of human - centered AI systems for product managers and knowledge workers."
  }
]

function InfoModal({ onClose, children, className = '' }) {
  useEffect(() => {
    const close = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', close)
    document.body.classList.add('modal-open')
    return () => {
      window.removeEventListener('keydown', close)
      document.body.classList.remove('modal-open')
    }
  }, [onClose])

  return (
    <motion.div
      className="lightbox-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
    >
      <motion.div
        className={`info-modal ${className}`.trim()}
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="info-modal-close" onClick={onClose} aria-label="close">×</button>
        {children}
      </motion.div>
    </motion.div>
  )
}

function PublicationItem({ pub }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <VineFrame seed={pub.title}>
        <div className="publication-item" onClick={() => setOpen(true)}>
          <h3 className="publication-title">{pub.title}</h3>
          <p className="publication-authors">{highlightAuthor(pub.authors)}</p>
          <p className="publication-venue">
            <Venue pub={pub} />
            {pub.award && <> · <Award>{pub.award}</Award></>}
          </p>
        </div>
      </VineFrame>
      <AnimatePresence>
        {open && (
          <InfoModal onClose={() => setOpen(false)}>
            <h3 className="modal-title">{pub.title}</h3>
            <div className="modal-meta">
              <p className="publication-authors">{highlightAuthor(pub.authors)}</p>
              <p className="publication-venue"><Venue pub={pub} /></p>
              {pub.award && <p><Award>{pub.award}</Award></p>}
            </div>
            <p className="publication-abstract">{pub.abstract}</p>
            {pub.url && (
              <p className="check-link">
                check out the paper <a href={pub.url} target="_blank" rel="noopener noreferrer">here</a>
              </p>
            )}
          </InfoModal>
        )}
      </AnimatePresence>
    </>
  )
}

const artItems = [
  {
    src: 'https://i.imgur.com/fFhrGHm.jpeg',
    alt: 'artwork by Dana Feng for Duo Cafe',
    label: 'duo cafe',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Duo+Cafe+New+York',
    hrefs: ['https://www.instagram.com/p/DXz_zjXD3rc/?hl=en&img_index=1', 'https://www.yelp.com/biz_photos/duo-cafe-new-york?select_video=sUVaDqo3ppBpxt6QCr1JUQ'],
    description: <><span className="highlight">large menu prints</span> that hang in their shop</>,
  },
  {
    src: 'https://i.imgur.com/QlRLdEt.png',
    alt: 'artwork by Dana Feng for Salswee',
    label: 'salswee',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Salswee+New+York',
    hrefs: ['https://salswee.com/pages/about', 'https://www.instagram.com/p/DWA8lpylV9e/?img_index=1'],
    description: <>artwork featured on their <span className="highlight">website</span> and <span className="highlight">social media</span></>,
  },
  {
    src: 'https://i.imgur.com/mmkhYmK.jpeg',
    alt: 'artwork by Dana Feng for Kuih Cafe',
    label: 'kuih cafe',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Kuih+Cafe+New+York',
    hrefs: ['https://www.instagram.com/p/DUuB0PEDoR1/?hl=en&img_index=1', 'https://www.instagram.com/p/DMWyyxJsjDP/'],
    description: <><span className="highlight">pastry boxes</span>, <span className="highlight">stickers</span>, and <span className="highlight">wall art</span></>,
  },
]

function ArtItem({ item }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <VineFrame seed={item.label}>
        <div className="publication-item row-with-thumb art-row" onClick={() => setOpen(true)}>
          <img src={item.src} alt={item.alt} className="row-thumb" />
          <div>
            <h3 className="publication-title"><PlaceName item={item} /></h3>
            <p className="publication-venue">{item.description}</p>
          </div>
        </div>
      </VineFrame>
      <AnimatePresence>
        {open && (
          <InfoModal onClose={() => setOpen(false)} className="art-modal">
            <img src={item.src} alt={item.alt} className="art-modal-img" />
            <h3 className="modal-title"><PlaceName item={item} /></h3>
            <p className="publication-abstract modal-body-center">{item.description}</p>
            <p className="check-link">
              check more out{' '}
              {item.hrefs.map((href, i) => (
                <React.Fragment key={href}>
                  {i > 0 && ' or '}
                  <a href={href} target="_blank" rel="noopener noreferrer">here</a>
                </React.Fragment>
              ))}
            </p>
          </InfoModal>
        )}
      </AnimatePresence>
    </>
  )
}

function ArtGrid() {
  return (
    <div className="publications-list">
      <div className="publication-item placeholder-card" aria-disabled="true">
        <p className="publication-award">oil painting coming soon</p>
      </div>
      {artItems.map((item, i) => (
        <ArtItem key={i} item={item} />
      ))}
    </div>
  )
}

function PlaceholderCard() {
  return (
    <div className="publication-item placeholder-card" aria-disabled="true">
      <p className="publication-award">new project coming soon</p>
    </div>
  )
}

const projects = [
  {
    title: 'list',
    src: '/images/list-logo.png',
    subtitle: (
      <>
        cofounded with{' '}
        <a
          href="https://www.linkedin.com/in/adannaabraham-igwe/"
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
        >
          adanna
        </a>
      </>
    ),
    description: 'app coming soon (in beta testing right now!)',
  },
]

function ProjectItem({ project }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <VineFrame seed={project.title}>
      <div className="publication-item row-with-thumb" onClick={() => setOpen(true)}>
        <img src={project.src} alt={`${project.title} logo`} className="row-thumb row-thumb-logo" />
        <div>
          <h3 className="publication-title">{project.title}</h3>
          <p className="publication-authors">{project.subtitle}</p>
          <p className="publication-venue">{project.description}</p>
        </div>
      </div>
      </VineFrame>
      <AnimatePresence>
        {open && (
          <InfoModal onClose={() => setOpen(false)}>
            <h3 className="modal-title">{project.title}</h3>
            <div className="modal-meta">
              <p className="publication-authors">{project.subtitle}</p>
            </div>
            <p className="publication-abstract modal-body-center">{project.description}</p>
          </InfoModal>
        )}
      </AnimatePresence>
    </>
  )
}

function ResearchInterests() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <SectionLink onClick={() => setOpen(true)}>read research interests</SectionLink>
      <AnimatePresence>
        {open && (
          <InfoModal onClose={() => setOpen(false)}>
            <h3 className="modal-title">research interests</h3>
            <p className="publication-abstract">
              i aim to understand not only how technological tools and systems are built, but also why they are built and how they, in turn, shape the people who use them. as someone who actively works with and is affected by rapidly evolving technologies (especially ai), i am attentive to the ways these tools influence how knowledge workers collaborate, learn, and develop expertise. this includes both their benefits and their unintended consequences, such as shifts in agency or increased reliance / cognitive offloading.
            </p>
            <p className="publication-abstract">
              i work at the intersection of academia and industry, grounding research in the lived realities of knowledge workers while seeing how we can make improvements. my goal is to both study and build systems that meaningfully support human development, rather than simply optimizing for efficiency.
            </p>
          </InfoModal>
        )}
      </AnimatePresence>
    </>
  )
}

function ProfilePicture() {
  const { theme } = useTheme()
  const [open, setOpen] = useState(false)
  const src = theme === 'light' ? profileImageLight : profileImageDark
  return (
    <>
      <VineFrame seed="profile" radius={10} className="vine-frame-inline" blooms={0.1} lush>
      <button type="button" className="profile-picture-wrapper" onClick={() => setOpen(true)} aria-label="open photo">
        <img
          src={src}
          alt="dana feng"
          className="profile-picture"
        />
      </button>
      </VineFrame>
      <AnimatePresence>
        {open && (
          <InfoModal onClose={() => setOpen(false)}>
            <img src={src} alt="dana feng" className={`art-modal-img${theme === 'light' ? '' : ' pfp-modal-trim'}`} />
          </InfoModal>
        )}
      </AnimatePresence>
    </>
  )
}

function sectionForPath(pathname) {
  if (pathname === '/research') return 'research'
  if (pathname === '/projects') return 'projects'
  if (pathname === '/art') return 'art'
  return 'about'
}

function About() {
  const location = useLocation()

  // Deep links (/research, /projects, /art) and in-app navigation scroll to that section
  useEffect(() => {
    const section = sectionForPath(location.pathname)
    if (section === 'about') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [location.key])

  return (
    <main className="about-container">

      <section id="about" className="page-section">
        <div className="about-content about-content-full">
          <h1 className="section-heading">
            about <FlowerAccent className="heading-accent" />
          </h1>
          <FadeIn delay={0.1}>
            <div className="profile-section">
              <ProfilePicture />
              <div className="social-links">
                <a href="mailto:danafeng308@gmail.com" className="social-link"><MdEmail /></a>
                <a href="https://scholar.google.com/citations?user=m4FSnfcAAAAJ&hl=en&authuser=1&oi=ao" target="_blank" rel="noopener noreferrer" className="social-link"><SiGooglescholar /></a>
                <a href="https://www.linkedin.com/in/dana-feng/" target="_blank" rel="noopener noreferrer" className="social-link"><FaLinkedin /></a>
              </div>
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <div className="text-section">
              <p className="about-text">
                hi! i'm dana :) i'm an independent human-computer interaction researcher interested in <span className="highlight">interaction design</span>, <span className="highlight">information synthesis</span>, <span className="highlight">socio-technical systems</span>, and <span className="highlight">social computing</span>. i'm also a software engineer at <a href="https://www.twosigma.com/" target="_blank" rel="noopener noreferrer">two sigma</a>, on the security engineering team, doing software development and infrastructure reliability work. in my free time, i'm an artist / illustrator, and have created work for various nyc cafes and bakeries.
              </p>
            </div>
          </FadeIn>
        </div>
      </section>

      <section id="research" className="page-section">
        <div className="publications-content">
          <FadeIn>
            <h2 className="section-heading">research <FlowerAccent className="heading-accent" /></h2>
          </FadeIn>

          <div className="publications-list">
            <FadeIn>
              <PlaceholderCard />
            </FadeIn>

            {publications.map((pub, i) => (
              <FadeIn key={i} delay={(i + 1) * 0.08}>
                <PublicationItem pub={pub} />
              </FadeIn>
            ))}
          </div>

          <FadeIn delay={0.32}>
            <ResearchInterests />
          </FadeIn>
        </div>
      </section>

      <section id="art" className="page-section">
        <div className="art-content">
          <FadeIn>
            <h2 className="section-heading">art <FlowerAccent className="heading-accent" /></h2>
          </FadeIn>

          <FadeIn delay={0.08}>
            <ArtGrid />
          </FadeIn>

          <FadeIn delay={0.16}>
            <SectionLink href="https://danascorner.vercel.app/">see my art site</SectionLink>
          </FadeIn>
        </div>
      </section>

      <section id="projects" className="page-section">
        <div className="publications-content">
          <FadeIn>
            <h2 className="section-heading">projects <FlowerAccent className="heading-accent" /></h2>
          </FadeIn>

          <div className="publications-list">
            {projects.map((project, i) => (
              <FadeIn key={i} delay={i * 0.08}>
                <ProjectItem project={project} />
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

    </main>
  )
}

export default About
