import { useState, type ReactNode, type FormEvent } from 'react'
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import './App.css'
import founderPhoto from './assets/founder-headshot.png'
import aeccMark from './assets/brand/logos/aecc-mark-dark.svg'
import agroLingoLogo from './assets/projects/agrolingo-logo.png'
import agroChainXLogo from './assets/projects/agrochainx-logo.png'
import hifzMateLogo from './assets/projects/hifzmate-logo.svg'
import kxSanctuaryLogo from './assets/projects/kx-sanctuary-logo.svg'
import { useWorkspaceClock } from './hooks/useWorkspaceClock'

type IconName =
  | 'grid' | 'book' | 'calendar' | 'activity' | 'flask' | 'brain'
  | 'message' | 'folder' | 'globe' | 'lightbulb' | 'target'
  | 'clipboard' | 'notebook' | 'github' | 'chart' | 'settings'
  | 'chevron' | 'search' | 'bell' | 'plus' | 'arrow' | 'external'
  | 'clock' | 'spark' | 'layers' | 'menu' | 'close'

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v15A2.5 2.5 0 0 1 6.5 18H20"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
    activity: <><path d="M3 12h4l3-8 4 16 3-8h4"/></>,
    flask: <><path d="M9 3h6M10 3v6l-5.5 9.2A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.8L14 9V3"/><path d="M8 15h8"/></>,
    brain: <><path d="M12 18V5a3 3 0 0 0-5.8-1A3.5 3.5 0 0 0 4 10a3.5 3.5 0 0 0 2 6.4A3 3 0 0 0 12 18Z"/><path d="M12 18V5a3 3 0 0 1 5.8-1A3.5 3.5 0 0 1 20 10a3.5 3.5 0 0 1-2 6.4A3 3 0 0 1 12 18Z"/></>,
    message: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"/></>,
    folder: <><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></>,
    globe: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></>,
    lightbulb: <><path d="M9 18h6M10 22h4M8 14a7 7 0 1 1 8 0c-.8.6-1 1.2-1 2H9c0-.8-.2-1.4-1-2Z"/></>,
    target: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>,
    clipboard: <><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M8 10h8M8 14h8M8 18h5"/></>,
    notebook: <><path d="M5 3h14v18H5zM3 7h4M3 12h4M3 17h4"/></>,
    github: <><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 6v-3.9a3.4 3.4 0 0 0-.9-2.7c3-.3 6.2-1.5 6.2-6.7a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.6s-1.2-.4-3.8 1.4a13.1 13.1 0 0 0-6.9 0C5.5 1.1 4.3 1.5 4.3 1.5a4.8 4.8 0 0 0-.1 3.6 5.2 5.2 0 0 0-1.4 3.6c0 5.2 3.2 6.4 6.2 6.7A3.4 3.4 0 0 0 8 18.1V22"/></>,
    chart: <><path d="M3 3v18h18"/><path d="m8 14 4-4 3 3 6-7"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z"/></>,
    chevron: <path d="m9 18 6-6-6-6"/>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
    plus: <path d="M12 5v14M5 12h14"/>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
    external: <><path d="M14 3h7v7M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    spark: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/></>,
    layers: <><path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16"/></>,
    close: <><path d="m18 6-12 12M6 6l12 12"/></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

const groups: { label: string; items: { label: string; path: string; icon: IconName }[] }[] = [
  { label: 'WORKSPACE', items: [{ label: 'Overview', path: '/workspace/overview', icon: 'grid' }, { label: 'Curriculum Explorer', path: '/workspace/curriculum', icon: 'book' }, { label: 'Daily Planner', path: '/workspace/planner', icon: 'calendar' }, { label: 'Study Tracker', path: '/workspace/study', icon: 'activity' }, { label: 'Practice Lab', path: '/workspace/practice', icon: 'flask' }] },
  { label: 'DEVELOPMENT', items: [{ label: 'Thinking Lab', path: '/workspace/thinking', icon: 'brain' }, { label: 'Communication Lab', path: '/workspace/communication', icon: 'message' }, { label: 'Research Laboratory', path: '/workspace/research', icon: 'flask' }, { label: 'Projects', path: '/workspace/projects', icon: 'folder' }] },
  { label: 'INNOVATION', items: [{ label: 'Global Problem Bank', path: '/workspace/problems', icon: 'globe' }, { label: 'Innovation Pipeline', path: '/workspace/innovation', icon: 'lightbulb' }, { label: 'Opportunity Tracker', path: '/workspace/opportunities', icon: 'target' }] },
  { label: 'RECORDS', items: [{ label: 'Assessments', path: '/workspace/assessments', icon: 'clipboard' }, { label: 'Learning Journal', path: '/workspace/journal', icon: 'notebook' }, { label: 'Evidence & GitHub', path: '/workspace/evidence', icon: 'github' }, { label: 'Analytics', path: '/workspace/analytics', icon: 'chart' }] },
]

const publicLinks = [
  { label: 'Home', path: '/', icon: 'grid' as IconName },
  { label: 'About', path: '/about', icon: 'message' as IconName },
  { label: 'Skills', path: '/skills', icon: 'layers' as IconName },
  { label: 'Projects', path: '/projects', icon: 'folder' as IconName },
  { label: 'Research', path: '/research', icon: 'flask' as IconName },
  { label: 'Achievements', path: '/achievements', icon: 'target' as IconName },
  { label: 'Experience', path: '/experience', icon: 'activity' as IconName },
  { label: 'Learning Journey', path: '/journey', icon: 'book' as IconName },
  { label: 'Contact', path: '/contact', icon: 'message' as IconName },
]

function WorkspaceLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const current = groups.flatMap(g => g.items).find(i => i.path === location.pathname)?.label ?? 'Overview'
  return (
    <div className="workspace">
      {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <NavLink to="/workspace/overview" className="brand-lockup" onClick={() => setMobileOpen(false)}>

        <span className="brand-mark"><img src={aeccMark} alt="AECC" /></span>
        <span><strong>AECC</strong><small>AI ENGINEERING COMMAND CENTRE</small></span>
        </NavLink>
        <div className="workspace-label"><span className="status-dot"/> PRIVATE WORKSPACE</div>
        <nav className="side-nav" aria-label="Workspace navigation">
          {groups.map(group => <div className="nav-group" key={group.label}>
            <p className="nav-heading">{group.label}</p>
            {group.items.map(item => <NavLink key={item.path} to={item.path} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <Icon name={item.icon}/><span>{item.label}</span>
            </NavLink>)}
          </div>)}
        </nav>
        <div className="sidebar-bottom">
          <NavLink to="/workspace/settings" className="nav-item"><Icon name="settings"/><span>Settings</span></NavLink>
          <div className="profile-mini"><div className="avatar">K</div><div><strong>Workspace owner</strong><small>Personal environment</small></div><span className="profile-more">â€¢â€¢â€¢</span></div>
        </div>
      </aside>
      <main className="workspace-main">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Icon name="menu"/></button>
          <div className="breadcrumbs"><span>Workspace</span><Icon name="chevron" size={14}/><strong>{current}</strong></div>
          <div className="topbar-actions">
            <div className="search-box"><Icon name="search" size={16}/><span>Search your workspace</span><kbd>âŒ˜ K</kbd></div>
            <button className="icon-button" aria-label="Notifications"><Icon name="bell"/></button>
            <NavLink to="/" className="public-link"><Icon name="external" size={15}/> Public portfolio</NavLink>
          </div>
        </header>
        <div className="workspace-content">
          <Routes>
            <Route path="/workspace/overview" element={<Overview/>}/>
            {groups.flatMap(g => g.items).filter(i => i.path !== '/workspace/overview').map(item => <Route key={item.path} path={item.path} element={<ModulePage title={item.label}/>} />)}
            <Route path="/workspace/settings" element={<ModulePage title="Settings"/>}/>
            <Route path="/workspace/*" element={<Navigate to="/workspace/overview" replace/>}/>
          </Routes>
        </div>
      </main>
    </div>
  )
}

function Overview() {
  const { dateLabel, timeLabel, timeZone, greeting } = useWorkspaceClock()
  const pillars = [
    ['01', 'Computer Science & Mathematics', 'Foundations, algorithms, systems and mathematical reasoning'],
    ['02', 'Machine Learning & AI Engineering', 'Models, deep learning, NLP, LLMs and deployment'],
    ['03', 'Data Engineering for AI', 'Data quality, pipelines, annotation and benchmarks'],
    ['04', 'AI Research & Scientific Thinking', 'Literature, hypotheses, experiments and reproducibility'],
    ['05', 'Software Engineering & Production', 'Architecture, testing, security and reliable systems'],
    ['06', 'Problem-Solving & Innovation', 'Critical thinking, systems thinking and solution design'],
    ['07', 'English & Professional Development', 'Communication, writing, presentation and collaboration'],
  ]
  return <div className="page-stack">
    <div className="page-heading">
      <div>
        <div className="eyebrow">
          {dateLabel.toUpperCase()} · YOUR ENGINEERING SPACE
        </div>
        <h1>{greeting}</h1>
        <p className="page-subtitle">
          A place to develop your craft, investigate meaningful problems and turn ideas into working systems.
        </p>
      </div>
      <div className="heading-actions">
        <span className="local-badge" title={`Local timezone: ${timeZone}`}>
          <span className="status-dot" />
          {timeLabel} · {timeZone}
        </span>
        <button
          className="button button-primary"
          onClick={() =>
            document.getElementById('today-focus')?.scrollIntoView({
              behavior: 'smooth',
            })
          }
        >
          <Icon name="plus" size={16} /> Plan today
        </button>
      </div>
    </div>
    <section className="welcome-panel">
      <div className="welcome-copy"><span className="welcome-kicker"><Icon name="spark" size={15}/> YOUR LONG-TERM ENGINEERING JOURNEY</span><h2>Learn with intention.<br/><em>Build with evidence.</em></h2><p>AECC brings your learning, research, problem-solving and engineering practice into one focused environment.</p><div className="welcome-actions"><a href="#today-focus" className="button button-light">Continue your day <Icon name="arrow" size={16}/></a><span className="welcome-note">100-day challenge Â· First development cycle</span></div></div>
      <div className="welcome-graphic" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit-core"><Icon name="layers" size={34}/></div><span className="orbit-node node-a">AI</span><span className="orbit-node node-b">CS</span><span className="orbit-node node-c">R&amp;D</span><span className="orbit-node node-d">BUILD</span></div>
    </section>
    <section className="stat-grid" aria-label="Learning targets">
      <div className="stat-card"><span className="stat-label">DAILY TARGET</span><strong>6 <small>hours</small></strong><span className="stat-foot">Your standard learning day</span></div>
      <div className="stat-card"><span className="stat-label">MINIMUM COMMITMENT</span><strong>4 <small>hours</small></strong><span className="stat-foot">Protect consistency</span></div>
      <div className="stat-card"><span className="stat-label">STRETCH TARGET</span><strong>8 <small>hours</small></strong><span className="stat-foot">When capacity allows</span></div>
      <div className="stat-card stat-card-muted"><span className="stat-label">TRACKED PROGRESS</span><strong>â€”</strong><span className="stat-foot">Awaiting verified activity</span></div>
    </section>
    <div className="content-grid">
      <section className="panel focus-panel" id="today-focus">
        <div className="section-heading"><div><span className="eyebrow">DAILY EXECUTION</span><h3>Today's focus</h3></div><span className="quiet-tag"><Icon name="clock" size={14}/> 6-hour framework</span></div>
        <p className="panel-intro">A suggested allocation for a balanced day. Record actual sessions in the Study Tracker when it is implemented.</p>
        <div className="focus-list">
          {[['Curriculum & foundations','2h','blue'],['Coding & experiments','1h 45m','teal'],['Research','1h','violet'],['Problem-solving','45m','amber'],['English & communication','30m','slate']].map(([label,time,color]) => <div className="focus-row" key={label}><span className={`focus-dot ${color}`}/><span>{label}</span><strong>{time}</strong></div>)}
        </div>
        <div className="allocation-total"><span>Total planned allocation</span><strong>6 hours</strong></div>
      </section>
      <section className="panel principle-panel">
        <span className="eyebrow">THE AECC METHOD</span><h3>From curiosity to impact.</h3><p className="panel-intro">A disciplined problem-solving process. A prototype is a stepâ€”not proof that a problem is solved.</p>
        <div className="method-steps">{['Observe','Define','Investigate','Reason','Conceptualise','Build','Validate','Communicate'].map((step,i)=><div className="method-step" key={step}><span>{String(i+1).padStart(2,'0')}</span>{step}</div>)}</div>
      </section>
    </div>
    <section className="panel pillars-panel">
      <div className="section-heading"><div><span className="eyebrow">YOUR DEVELOPMENT FRAMEWORK</span><h3>Seven learning pillars</h3><p className="panel-intro">The knowledge areas that shape your long-term engineering capability.</p></div><span className="quiet-tag">FOUNDATION</span></div>
      <div className="pillar-list">{pillars.map(([number,title,description])=><div className="pillar-row" key={number}><span className="pillar-number">{number}</span><div className="pillar-copy"><strong>{title}</strong><span>{description}</span></div><Icon name="chevron" size={16}/></div>)}</div>
    </section>
    <footer className="workspace-footer"><span>AECC Â· AI Engineering Command Centre</span><span>Learn Â· Think Â· Research Â· Build Â· Validate Â· Communicate Â· Improve</span></footer>
  </div>
}

function ModulePage({ title }: { title: string }) {
  return <div className="module-empty"><div className="module-icon"><Icon name="layers" size={24}/></div><span className="eyebrow">AECC WORKSPACE MODULE</span><h1>{title}</h1><p>This module is part of the AECC specification. Its workflows and data model will be implemented in the relevant development sprint.</p><span className="quiet-tag">Not implemented yet Â· No progress has been fabricated</span></div>
}

function PortfolioLayout() {
  return <div className="portfolio">
    <header className="portfolio-nav"><NavLink to="/" className="portfolio-brand"><span className="brand-mark"><img src={aeccMark} alt="" /></span>AECC<span className="brand-divider"/>Portfolio</NavLink><nav>{publicLinks.slice(1).map(link=><NavLink key={link.path} to={link.path}>{link.label}</NavLink>)}</nav><NavLink className="button button-outline" to="/workspace/overview">Workspace <Icon name="arrow" size={15}/></NavLink></header>
    <Routes>
      <Route path="/" element={<PortfolioHome/>}/>
      {publicLinks.slice(1).map(link=><Route key={link.path} path={link.path.slice(1)} element={link.path === '/about' ? <AboutPage/> : link.path === '/skills' ? <SkillsPage/> : link.path === '/research' ? <ResearchPage/> : link.path === '/achievements' ? <AchievementsPage/> : link.path === '/experience' ? <ExperiencePage/> : link.path === '/journey' ? <LearningJourneyPage/> : link.path === '/projects' ? <ProjectsPage/> : link.path === '/contact' ? <ContactPage/> : <PublicPage title={link.label}/>} />)}
      <Route path="projects/:slug" element={<ProjectDetailPage/>}/>
      <Route path="*" element={<Navigate to="/" replace/>}/>
    </Routes>
    <footer className="portfolio-footer"><span>AECC Â· Professional Portfolio</span><span>Computer Scientist | AI &amp; Software Engineering</span></footer>
  </div>
}

function ProfessionalBadge() {
  const [flipped, setFlipped] = useState(false)

  return (
    <div className="identity-stage" aria-label="Interactive professional identity badge">
      <div className="badge-assembly">
        <div className="lanyard-anchor" aria-hidden="true">
          <div className="lanyard-webbing">
            <span>AECC Â· AI ENGINEERING</span>
          </div>
          <div className="lanyard-stitch" />
          <div className="badge-metal-loop" />
          <div className="badge-hook">
            <span className="hook-ring" />
            <span className="hook-body" />
            <span className="hook-gate" />
          </div>
        </div>

        <div className="badge-holder">
          <button
            className="badge-flip-control"
            type="button"
            onClick={() => setFlipped(value => !value)}
            aria-label={flipped ? 'Show front of identity badge' : 'Show back of identity badge'}
            aria-pressed={flipped}
          >
            <span className={`badge-card ${flipped ? 'is-flipped' : ''}`}>
              <span className="badge-face badge-front">
                <span className="badge-card-perforation" aria-hidden="true" />
                <span className="badge-topline">
                  <img src={aeccMark} alt="" />
                  <span>AI ENGINEERING COMMAND CENTRE</span>
                  <small>AECC Â· 001</small>
                </span>
                <span className="badge-photo-wrap">
                  <img className="badge-photo" src={founderPhoto} alt="Portrait of Halifa Rabiu Ibrahim" />
                </span>
                <span className="badge-person">
                  <strong>Halifa Rabiu Ibrahim</strong>
                  <span className="badge-role">COMPUTER SCIENTIST</span>
                  <span className="badge-speciality-front">AI &amp; SOFTWARE ENGINEERING</span>
                </span>
                <span className="badge-front-details">
                  <span><small>COUNTRY</small><strong>NIGERIA</strong></span>
                  <span><small>PHONE</small><strong>+234 815 005 657</strong></span>
                </span>
                <span className="badge-rule" />
                <span className="badge-footerline">
                  <span>PROFESSIONAL IDENTITY</span>
                  <span>LEARN Â· RESEARCH Â· BUILD</span>
                </span>
                <span className="badge-sheen" />
              </span>

              <span className="badge-face badge-back">
                <span className="badge-back-brand">
                  <img src={aeccMark} alt="" />
                  <span>AECC <small>PROFESSIONAL PROFILE</small></span>
                </span>
                <span className="badge-back-name">Halifa Rabiu Ibrahim</span>
                <span className="badge-back-role">Computer Scientist Â· AI &amp; Software Engineering</span>
                <span className="badge-rule" />
                <span className="badge-back-content">
                  <span className="badge-qr-placeholder">
                    <span className="qr-frame" aria-hidden="true">
                      <span className="qr-corner qr-tl" />
                      <span className="qr-corner qr-tr" />
                      <span className="qr-corner qr-bl" />
                      <span className="qr-centre"><img src={aeccMark} alt="" /></span>
                    </span>
                    <small>PROFILE QR</small>
                    <em>Activates when portfolio URL is set</em>
                  </span>
                  <span className="badge-socials">
                    <a href="https://github.com/Rhibrahim15" target="_blank" rel="noreferrer" aria-label="GitHub profile">
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.67-3.75-1.32-3.75-1.32-.5-1.28-1.23-1.62-1.23-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 1.7 2.62 1.21 3.26.93.1-.72.39-1.21.71-1.49-2.47-.28-5.07-1.24-5.07-5.5 0-1.22.44-2.21 1.15-2.99-.12-.28-.5-1.42.11-2.95 0 0 .94-.3 3.06 1.14a10.65 10.65 0 0 1 5.57 0c2.12-1.44 3.06-1.14 3.06-1.14.61 1.53.23 2.67.11 2.95.72.78 1.15 1.77 1.15 2.99 0 4.27-2.61 5.22-5.09 5.49.4.35.75 1.02.75 2.06v3.08c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"/></svg>
                      <span>GitHub</span><small>@Rhibrahim15</small>
                    </a>
                    <a href="https://www.linkedin.com/in/rabiu-halifa-ibrahim/" target="_blank" rel="noreferrer" aria-label="LinkedIn profile">
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.45 2H3.55C2.69 2 2 2.68 2 3.52v16.96c0 .84.69 1.52 1.55 1.52h16.9c.86 0 1.55-.68 1.55-1.52V3.52c0-.84-.69-1.52-1.55-1.52ZM7.93 18.45H4.96V9.02h2.97v9.43ZM6.44 7.73a1.72 1.72 0 1 1 0-3.44 1.72 1.72 0 0 1 0 3.44Zm12.01 10.72h-2.96v-4.59c0-1.09-.02-2.49-1.52-2.49-1.52 0-1.75 1.19-1.75 2.41v4.67H9.26V9.02h2.84v1.29h.04c.4-.74 1.36-1.52 2.8-1.52 3 0 3.55 1.97 3.55 4.53v5.13Z"/></svg>
                      <span>LinkedIn</span><small>rabiu-halifa-ibrahim</small>
                    </a>
                  </span>
                </span>
                <span className="badge-back-footer">NIGERIA <span>Â·</span> AECC DIGITAL IDENTITY</span>
                <span className="badge-sheen" />
              </span>
            </span>
          </button>
        </div>
      </div>
      <p className="badge-hint"><span>{flipped ? 'BACK OF CARD' : 'FRONT OF CARD'}</span> Â· Click badge to flip</p>
    </div>
  )
}

function PortfolioHome() {
  const featuredProjects = projects
  const featuredMilestones = recognitionRecords.slice(0, 4)

  return (
    <main className="portfolio-home">
      <section className="portfolio-hero">
        <span className="eyebrow">PROFESSIONAL PORTFOLIO Â· UNDER CONSTRUCTION</span>
        <div className="portfolio-hero-grid">
          <div className="portfolio-identity">
            <h1>Halifa Rabiu Ibrahim<br/><em>Computer Scientist | AI &amp; Software Engineering</em></h1>
            <p className="portfolio-lead">An emerging AI and software engineering professional developing expertise in artificial intelligence, NLP, data engineering, software systems and scientific research.</p>
            <div className="portfolio-actions">
              <NavLink className="button button-primary" to="/projects">Explore projects <Icon name="arrow" size={16}/></NavLink>
              <NavLink className="button button-outline" to="/contact">Get in touch</NavLink>
            </div>
            <p className="portfolio-disclaimer">A growing record of learning, research and engineering workâ€”presented with clear distinctions between completed work, active development and future directions.</p>
          </div>
          <ProfessionalBadge/>
        </div>
      </section>

      <section className="home-positioning">
        <div className="home-section-intro">
          <span className="eyebrow">01 Â· PROFESSIONAL OVERVIEW</span>
          <h2>Building useful systems.<br/><em>Learning through evidence.</em></h2>
        </div>
        <div className="home-positioning-copy">
          <p>I am a Computer Science graduate interested in the engineering of intelligent, dependable software. My current work brings together applied AI, language technology, data and full-stack development.</p>
          <p>I am particularly interested in practical problems where good data, thoughtful system design and careful evaluation can make technology more useful and accessible.</p>
          <NavLink className="text-link" to="/about">More about my background <Icon name="arrow" size={15}/></NavLink>
        </div>
        <div className="home-fact-strip">
          <div><span>EDUCATION</span><strong>B.Sc. Computer Science</strong><small>Federal University Dutse</small></div>
          <div><span>PRIMARY FOCUS</span><strong>AI &amp; Software Engineering</strong><small>Research Â· Systems Â· Products</small></div>
          <div><span>LOCATION</span><strong>Nigeria</strong><small>Working across local and global contexts</small></div>
        </div>
      </section>

      <section className="home-projects-section">
        <div className="home-section-heading">
          <div><span className="eyebrow">02 Â· SELECTED ENGINEERING WORK</span><h2>Projects in progress and practice.</h2><p>A selection of products and technical explorations, with each project's current stage made explicit.</p></div>
          <NavLink className="text-link" to="/projects">All projects <Icon name="arrow" size={15}/></NavLink>
        </div>
        <div className="home-project-grid">
          {featuredProjects.map((project, index) => (
            <NavLink className={`home-project-card ${index === 0 ? 'is-featured' : ''}`} to={`/projects/${project.slug}`} key={project.slug}>
              <div className={`home-project-visual project-art-${project.slug}`}>
                <span className="home-project-number">{String(index + 1).padStart(2, '0')}</span>
                <img src={project.logo} alt={`${project.name} logo`}/>
                <span className={`home-project-state status-${project.statusTone}`}>{project.status}</span>
              </div>
              <div className="home-project-copy">
                <span className="eyebrow">{project.category}</span>
                <h3>{project.name}</h3>
                <p>{project.summary}</p>
                <span className="home-project-link">View project <Icon name="arrow" size={14}/></span>
              </div>
            </NavLink>
          ))}
        </div>
      </section>

      <section className="home-research-section">
        <div className="home-section-heading">
          <div><span className="eyebrow">03 Â· RESEARCH INTERESTS</span><h2>Questions worth investigating.</h2><p>Research directions emerging from applied work in language technology and agricultural AI.</p></div>
          <NavLink className="text-link" to="/research">Research profile <Icon name="arrow" size={15}/></NavLink>
        </div>
        <div className="home-research-grid">
          {researchInterests.map(item => (
            <article className="home-research-card" key={item.number}>
              <span>{item.number}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <div>{item.tags.map(tag => <small key={tag}>{tag}</small>)}</div>
            </article>
          ))}
        </div>
        <div className="home-research-context">
          <img src={agroLingoLogo} alt="AgroLingo AI logo"/>
          <div><span className="eyebrow">FLAGSHIP APPLIED CONTEXT</span><h3>AgroLingo AI</h3><p>Connecting Hausaâ€“English agricultural knowledge, dataset development and evidence-grounded question answering.</p></div>
          <NavLink className="button button-outline" to="/projects/agrolingo-ai">Explore AgroLingo <Icon name="arrow" size={15}/></NavLink>
        </div>
      </section>

      <section className="home-milestones-section">
        <div className="home-section-heading">
          <div><span className="eyebrow">04 Â· SELECTED MILESTONES</span><h2>Learning, contribution and recognition.</h2><p>A few verified milestones from academic development, programme participation and service.</p></div>
          <NavLink className="text-link" to="/achievements">All achievements <Icon name="arrow" size={15}/></NavLink>
        </div>
        <div className="home-milestone-list">
          {featuredMilestones.map((item, index) => (
            <article className="home-milestone" key={`${item.year}-${item.title}`}>
              <span className="home-milestone-index">{String(index + 1).padStart(2, '0')}</span>
              <div><span className="eyebrow">{item.year} Â· {item.kind}</span><h3>{item.title}</h3><small>{item.organisation}</small><p>{item.description}</p></div>
              <span className="home-milestone-status">{item.status}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="home-journey-cta">
        <div><span className="eyebrow">05 Â· CONTINUOUS DEVELOPMENT</span><h2>Engineering is a practice, not a title.</h2><p>Explore the learning journey, technical capabilities and experiences behind the work.</p></div>
        <div className="home-journey-links">
          <NavLink to="/journey">Learning journey <Icon name="arrow" size={15}/></NavLink>
          <NavLink to="/skills">Technical skills <Icon name="arrow" size={15}/></NavLink>
          <NavLink to="/experience">Experience &amp; service <Icon name="arrow" size={15}/></NavLink>
        </div>
      </section>

      <section className="home-contact-cta">
        <div><span className="eyebrow">LET'S CONNECT</span><h2>Interested in thoughtful, useful technology?</h2><p>Open to meaningful conversations, research collaboration and opportunities to build.</p></div>
        <NavLink className="button button-primary" to="/contact">Get in touch <Icon name="arrow" size={15}/></NavLink>
      </section>
    </main>
  )
}

function AboutPage() {
  return (
    <main className="about-page">
      <section className="about-intro">
        <div className="about-copy">
          <span className="eyebrow">ABOUT Â· PROFESSIONAL PROFILE</span>
          <h1>Curious by nature.<br/><em>Engineering with purpose.</em></h1>
          <p className="about-lead">I am Halifa Rabiu Ibrahim, a computer scientist from Nigeria interested in building useful software, exploring artificial intelligence, and applying rigorous engineering and research to meaningful problems.</p>
          <p className="about-body">My work sits at the intersection of AI and software engineering. I am developing my capability across machine learning, natural language processing, data engineering and dependable software systems, with a particular interest in technologies that can serve people and communities across Africa and beyond.</p>
          <div className="about-actions">
            <NavLink className="button button-primary" to="/projects">Explore my projects <Icon name="arrow" size={15}/></NavLink>
            <NavLink className="button button-outline" to="/contact">Get in touch</NavLink>
          </div>
        </div>
        <div className="about-portrait-card">
          <div className="about-portrait-frame"><img src={founderPhoto} alt="Portrait of Halifa Rabiu Ibrahim"/></div>
          <div className="about-portrait-caption"><strong>Halifa Rabiu Ibrahim</strong><span>COMPUTER SCIENTIST Â· NIGERIA</span></div>
          <div className="about-portrait-mark"><img src={aeccMark} alt="AECC"/></div>
        </div>
      </section>

      <section className="about-facts" aria-label="Professional profile facts">
        <div><span>EDUCATION</span><strong>B.Sc. Computer Science</strong><small>Federal University Dutse</small></div>
        <div><span>BASED IN</span><strong>Nigeria</strong><small>Building for global contexts</small></div>
        <div><span>PROFESSIONAL FOCUS</span><strong>AI &amp; Software Engineering</strong><small>Research Â· Systems Â· Products</small></div>
      </section>

      <section className="about-section">
        <div className="about-section-heading"><span className="eyebrow">WHAT DRIVES MY WORK</span><h2>From understanding to useful systems.</h2><p>I value the process behind good engineering: asking better questions, understanding the problem, testing assumptions and being honest about evidence.</p></div>
        <div className="about-principles">
          <article><span>01</span><h3>Understand the problem</h3><p>Start with context, users and evidence instead of rushing towards a technology or solution.</p></article>
          <article><span>02</span><h3>Build with discipline</h3><p>Use sound foundations, clear architecture, testing and iterative development to make systems dependable.</p></article>
          <article><span>03</span><h3>Learn in the open</h3><p>Document decisions, share useful work and treat feedback and reproducibility as part of the engineering process.</p></article>
        </div>
      </section>

      <section className="about-section about-education">
        <div><span className="eyebrow">EDUCATION</span><h2>Academic foundation</h2></div>
        <div className="education-entry"><span className="education-marker"/><div><strong>Bachelor of Science in Computer Science</strong><span>Federal University Dutse Â· Jigawa State, Nigeria</span><small>Graduated December 2025</small></div><span className="education-tag">B.Sc.</span></div>
      </section>

      <section className="about-bottom-cta"><div><span className="eyebrow">CONTINUE EXPLORING</span><h2>See what I am learning and building.</h2><p>Explore selected projects, technical interests and ongoing development.</p></div><div className="about-cta-links"><NavLink to="/skills" className="text-link">Technical skills <Icon name="arrow" size={15}/></NavLink><NavLink to="/projects" className="text-link">Selected projects <Icon name="arrow" size={15}/></NavLink><NavLink to="/journey" className="text-link">Learning journey <Icon name="arrow" size={15}/></NavLink></div></section>
    </main>
  )
}


type SkillStage = 'Applied' | 'Practising' | 'Foundational'
type SkillCategory = 'Software engineering' | 'AI & machine learning' | 'Data engineering' | 'Research & communication' | 'Tools & platforms'

type SkillRecord = {
  name: string
  category: SkillCategory
  stage: SkillStage
  context: string
  evidence: string
  href?: string
}

const skillRecords: SkillRecord[] = [
  { name: 'Python', category: 'Software engineering', stage: 'Applied', context: 'Used across AI engineering exercises, data work and project development.', evidence: 'AI Engineering 100-day practice', href: '/projects/agrolingo-ai' },
  { name: 'Go', category: 'Software engineering', stage: 'Practising', context: 'Focused study through structured programming exercises and the Learn2Earn Piscine.', evidence: 'Go programming practice' },
  { name: 'JavaScript & TypeScript', category: 'Software engineering', stage: 'Applied', context: 'Used for React interfaces, application logic and typed project foundations.', evidence: 'HifzMate Â· KX Sanctuary OS', href: '/projects/kx-sanctuary-os' },
  { name: 'React', category: 'Software engineering', stage: 'Applied', context: 'Building component-based web experiences and the AECC portfolio.', evidence: 'AECC Â· HifzMate', href: '/projects/hifzmate' },
  { name: 'Node.js & Express', category: 'Software engineering', stage: 'Applied', context: 'Used as the API foundation for a full-stack application.', evidence: 'HifzMate', href: '/projects/hifzmate' },
  { name: 'Flutter & Dart', category: 'Software engineering', stage: 'Applied', context: 'Used for farmer-facing mobile application workflows.', evidence: 'AgroLingo AI', href: '/projects/agrolingo-ai' },
  { name: 'Rust, C++ & Java', category: 'Software engineering', stage: 'Foundational', context: 'Programming languages in the broader computer science learning path.', evidence: 'Ongoing foundations' },
  { name: 'Machine learning', category: 'AI & machine learning', stage: 'Practising', context: 'Developing practical understanding of model workflows, evaluation and applied ML.', evidence: 'AI engineering practice' },
  { name: 'Natural language processing', category: 'AI & machine learning', stage: 'Practising', context: 'Exploring language technologies with a focus on Hausa and English agricultural question answering.', evidence: 'AgroLingo AI', href: '/projects/agrolingo-ai' },
  { name: 'LLMs & RAG', category: 'AI & machine learning', stage: 'Practising', context: 'Investigating retrieval-augmented generation and evidence-grounded responses.', evidence: 'AgroLingo AI', href: '/projects/agrolingo-ai' },
  { name: 'Prompt engineering & AI evaluation', category: 'AI & machine learning', stage: 'Practising', context: 'Studying prompt design, model behaviour, evaluation and responsible AI practice.', evidence: 'AI engineering learning' },
  { name: 'Data preparation & analysis', category: 'Data engineering', stage: 'Applied', context: 'Working with structured agricultural knowledge, terminology and question-answer data.', evidence: 'AgroLingo datasets', href: '/projects/agrolingo-ai' },
  { name: 'Pandas & scikit-learn', category: 'Data engineering', stage: 'Practising', context: 'Python tools used in data analysis and machine learning foundations.', evidence: 'Data science practice' },
  { name: 'MongoDB', category: 'Data engineering', stage: 'Applied', context: 'Used in application data architecture and persistence.', evidence: 'HifzMate', href: '/projects/hifzmate' },
  { name: 'PostgreSQL & Prisma', category: 'Data engineering', stage: 'Practising', context: 'Working through the persistent data foundation for a typed application architecture.', evidence: 'KX Sanctuary OS', href: '/projects/kx-sanctuary-os' },
  { name: 'Research methodology', category: 'Research & communication', stage: 'Practising', context: 'Developing research questions, reviewing literature and thinking about reproducible evaluation.', evidence: 'Hausa agricultural NLP research', href: '/projects/agrolingo-ai' },
  { name: 'Technical writing & documentation', category: 'Research & communication', stage: 'Applied', context: 'Maintaining project specifications, engineering notes and structured documentation.', evidence: 'KX Sanctuary OS', href: '/projects/kx-sanctuary-os' },
  { name: 'Problem-solving & systems thinking', category: 'Research & communication', stage: 'Practising', context: 'Applying a structured process: observe, define, investigate, reason, build and validate.', evidence: 'AECC engineering method' },
  { name: 'Git & GitHub', category: 'Tools & platforms', stage: 'Applied', context: 'Version control, repository workflows and evidence-based development.', evidence: 'Public repositories' },
  { name: 'VS Code & development tooling', category: 'Tools & platforms', stage: 'Applied', context: 'Daily development environment across web, Python and systems projects.', evidence: 'Engineering workflow' },
  { name: 'Figma & Canva', category: 'Tools & platforms', stage: 'Applied', context: 'Interface design, visual communication and product presentation.', evidence: 'AECC design workflow' },
]

const skillCategories: ('All' | SkillCategory)[] = [
  'All',
  'Software engineering',
  'AI & machine learning',
  'Data engineering',
  'Research & communication',
  'Tools & platforms',
]

function SkillsPage() {
  const [activeCategory, setActiveCategory] = useState<'All' | SkillCategory>('All')
  const visibleSkills = activeCategory === 'All'
    ? skillRecords
    : skillRecords.filter(skill => skill.category === activeCategory)

  const stageClass = (stage: SkillStage) => stage === 'Applied'
    ? 'skill-stage-applied'
    : stage === 'Practising' ? 'skill-stage-practising' : 'skill-stage-foundational'

  return (
    <main className="skills-page">
      <section className="skills-heading">
        <span className="eyebrow">CAPABILITIES Â· CONTINUOUS DEVELOPMENT</span>
        <h1>Skills built through<br/><em>practice and evidence.</em></h1>
        <p>This is a working record of the technologies, methods and professional capabilities I am developing and applying. Skill stages describe current contextâ€”not a numerical proficiency score.</p>
        <div className="skills-summary">
          <span><strong>{skillRecords.length.toString().padStart(2, '0')}</strong> RECORDED SKILLS</span>
          <span><strong>05</strong> CAPABILITY AREAS</span>
          <span><strong>03</strong> DEVELOPMENT STAGES</span>
        </div>
      </section>

      <section className="skills-principle">
        <div className="skills-principle-mark"><Icon name="layers" size={23}/></div>
        <div>
          <span className="eyebrow">HOW TO READ THIS PAGE</span>
          <h2>Evidence over percentages.</h2>
          <p>Each skill is connected to a practical context, project or learning activity where possible. The labels are deliberately conservative and will be updated as stronger evidence becomes available.</p>
        </div>
      </section>

      <div className="skills-toolbar">
        <div>
          <span className="eyebrow">SKILL CATEGORIES</span>
          <p>Filter by area of practice</p>
        </div>
        <div className="skills-filters" role="group" aria-label="Filter skills by category">
          {skillCategories.map(category => (
            <button
              key={category}
              type="button"
              className={`skills-filter ${activeCategory === category ? 'active' : ''}`}
              onClick={() => setActiveCategory(category)}
              aria-pressed={activeCategory === category}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <section className="skills-grid" aria-live="polite">
        {visibleSkills.map(skill => (
          <article className="skill-card" key={skill.name}>
            <div className="skill-card-top">
              <span className="skill-category-label">{skill.category}</span>
              <span className={`skill-stage ${stageClass(skill.stage)}`}>{skill.stage}</span>
            </div>
            <h2>{skill.name}</h2>
            <p>{skill.context}</p>
            <div className="skill-evidence">
              <span>EVIDENCE / CONTEXT</span>
              {skill.href
                ? <NavLink to={skill.href}>{skill.evidence} <Icon name="arrow" size={13}/></NavLink>
                : <strong>{skill.evidence}</strong>}
            </div>
          </article>
        ))}
      </section>

      <section className="skills-development">
        <div>
          <span className="eyebrow">DEVELOPMENT STAGES</span>
          <h2>Capability is demonstrated, not claimed.</h2>
          <p>These labels describe how each skill currently appears in the work record. They are not formal certifications or independent assessments.</p>
        </div>
        <div className="skills-stage-legend">
          <div><span className="skill-stage skill-stage-applied">Applied</span><p>Used in a project, implementation or concrete work activity.</p></div>
          <div><span className="skill-stage skill-stage-practising">Practising</span><p>Actively developing through exercises, experiments or guided application.</p></div>
          <div><span className="skill-stage skill-stage-foundational">Foundational</span><p>Part of the learning path; practical depth is still being established.</p></div>
        </div>
      </section>
    </main>
  )
}


type ResearchStage = 'In development' | 'Research direction' | 'Planned investigation'

type ResearchItem = {
  title: string
  focus: string
  description: string
  stage: ResearchStage
  output: string
}

const researchInterests = [
  {
    number: '01',
    title: 'Hausa NLP & low-resource languages',
    description: 'Language technologies for Hausa, including the challenges of data scarcity, linguistic variation and useful evaluation.',
    tags: ['Hausa NLP', 'Low-resource languages'],
  },
  {
    number: '02',
    title: 'Agricultural question answering',
    description: 'Language-accessible systems that help make agricultural knowledge understandable and useful to farmers.',
    tags: ['Agricultural AI', 'Question answering'],
  },
  {
    number: '03',
    title: 'Dataset quality & evaluation',
    description: 'How data provenance, coverage, diversity and annotation quality influence the reliability of language-model responses.',
    tags: ['Data quality', 'Benchmarking'],
  },
  {
    number: '04',
    title: 'Retrieval-augmented generation',
    description: 'Grounding generated answers in relevant agricultural knowledge and evaluating factuality, relevance and evidence use.',
    tags: ['RAG', 'Factuality'],
  },
]

const researchItems: ResearchItem[] = [
  {
    title: 'Hausaâ€“English agricultural knowledge resources',
    focus: 'AgroLingo AI Â· Dataset development',
    description: 'Developing and organising agricultural question-answer pairs, terminology and domain knowledge with attention to source quality and language coverage.',
    stage: 'In development',
    output: 'Structured dataset resources and documentation',
  },
  {
    title: 'Data quality and diversity in Hausa agricultural question answering',
    focus: 'Potential empirical investigation',
    description: 'Investigating how dataset quality, topical coverage and linguistic diversity may affect the usefulness and reliability of Hausa agricultural question-answering systems.',
    stage: 'Research direction',
    output: 'A testable research question and evaluation plan',
  },
  {
    title: 'Evidence-grounded agricultural responses with RAG',
    focus: 'AgroLingo AI Â· System evaluation',
    description: 'Exploring retrieval-augmented generation for agricultural guidance, with attention to retrieval relevance, answer faithfulness and appropriate uncertainty.',
    stage: 'Research direction',
    output: 'Baseline comparisons and evaluation criteria',
  },
]

function ResearchPage() {
  const [activeResearchTab, setActiveResearchTab] = useState<'All' | ResearchStage>('All')
  const visibleResearch = activeResearchTab === 'All'
    ? researchItems
    : researchItems.filter(item => item.stage === activeResearchTab)

  const stageClass = (stage: ResearchStage) => {
    if (stage === 'In development') return 'research-stage-active'
    if (stage === 'Research direction') return 'research-stage-direction'
    return 'research-stage-planned'
  }

  return (
    <main className="research-page">
      <section className="research-hero">
        <span className="eyebrow">RESEARCH Â· LANGUAGE Â· APPLIED AI</span>
        <h1>Research shaped by<br/><em>real-world problems.</em></h1>
        <p className="research-lead">I am developing a research direction at the intersection of Hausa language technology, agricultural knowledge and reliable AI systemsâ€”with a focus on practical problems in low-resource language settings.</p>
        <div className="research-metrics">
          <span><strong>04</strong> RESEARCH INTERESTS</span>
          <span><strong>03</strong> RESEARCH RECORDS</span>
          <span><strong>01</strong> CONNECTED FLAGSHIP PROJECT</span>
        </div>
      </section>

      <section className="research-focus-section">
        <div className="research-section-heading">
          <div><span className="eyebrow">01 Â· RESEARCH INTERESTS</span><h2>Questions worth investigating.</h2></div>
          <p>These themes guide the problems, methods and systems I am exploring.</p>
        </div>
        <div className="research-interest-grid">
          {researchInterests.map(item => (
            <article className="research-interest-card" key={item.number}>
              <span className="research-index">{item.number}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <div className="research-tags">{item.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
            </article>
          ))}
        </div>
      </section>

      <section className="research-active-section">
        <div className="research-section-heading">
          <div><span className="eyebrow">02 Â· RESEARCH ACTIVITY</span><h2>Work in progress and directions.</h2></div>
          <p>Statuses distinguish ongoing development from ideas that still need a formal study design.</p>
        </div>
        <div className="research-tabs" role="group" aria-label="Filter research records">
          {(['All', 'In development', 'Research direction', 'Planned investigation'] as const).map(tab => (
            <button key={tab} type="button" className={`research-tab ${activeResearchTab === tab ? 'active' : ''}`} onClick={() => setActiveResearchTab(tab)} aria-pressed={activeResearchTab === tab}>{tab}</button>
          ))}
        </div>
        <div className="research-record-list" aria-live="polite">
          {visibleResearch.map((item, index) => (
            <article className="research-record" key={item.title}>
              <span className="research-record-number">{String(index + 1).padStart(2, '0')}</span>
              <div className="research-record-main">
                <span className="research-record-focus">{item.focus}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <div className="research-output"><span>INTENDED OUTPUT</span><strong>{item.output}</strong></div>
              </div>
              <span className={`research-stage ${stageClass(item.stage)}`}>{item.stage}</span>
            </article>
          ))}
          {visibleResearch.length === 0 && <p className="research-empty">No records currently use this status. This page will be updated as the work develops.</p>}
        </div>
      </section>

      <section className="research-method-section">
        <div>
          <span className="eyebrow">03 Â· RESEARCH APPROACH</span>
          <h2>From a practical problem to defensible evidence.</h2>
          <p>The intended approach is iterative: understand the problem and existing work, define a researchable question, document data and methods, establish baselines, evaluate results and communicate limitations.</p>
        </div>
        <ol className="research-method-steps">
          <li><span>01</span><div><strong>Review</strong><p>Study related work and identify what is not yet answered.</p></div></li>
          <li><span>02</span><div><strong>Define</strong><p>Formulate a focused question, scope and measurable objectives.</p></div></li>
          <li><span>03</span><div><strong>Prepare</strong><p>Document data sources, selection, annotation and limitations.</p></div></li>
          <li><span>04</span><div><strong>Evaluate</strong><p>Establish baselines and assess results with suitable metrics and human review.</p></div></li>
          <li><span>05</span><div><strong>Report</strong><p>Share methods, evidence, limitations and reproducible findings.</p></div></li>
        </ol>
      </section>

      <section className="research-publications">
        <div className="research-publications-copy">
          <span className="eyebrow">04 Â· PUBLICATIONS & SCHOLARLY OUTPUT</span>
          <h2>Evidence first. Publication when ready.</h2>
          <p>No peer-reviewed publications or preprints are being presented on this page at this stage. Research outputs will be listed here when they are completed and their publication status can be verified.</p>
        </div>
        <div className="research-publication-empty">
          <Icon name="book" size={24}/>
          <strong>Publication record in progress</strong>
          <span>Completed papers, preprints, reports and datasets will be distinguished by their actual status.</span>
        </div>
      </section>

      <section className="research-project-link">
        <div className="research-project-mark"><Icon name="spark" size={24}/></div>
        <div className="research-project-copy">
          <span className="eyebrow">FLAGSHIP APPLIED RESEARCH CONTEXT</span>
          <h2>AgroLingo AI</h2>
          <p>Hausa and English agricultural AI provides the practical context connecting language technology, dataset development and evidence-grounded question answering.</p>
        </div>
        <NavLink className="button button-outline" to="/projects/agrolingo-ai">Explore project <Icon name="arrow" size={15}/></NavLink>
      </section>
    </main>
  )
}



type RecognitionKind = 'Education' | 'Programme selection' | 'Training & certification' | 'National representation' | 'Professional milestone'

type RecognitionRecord = {
  year: string
  title: string
  organisation: string
  description: string
  status: string
  kind: RecognitionKind
}

const recognitionRecords: RecognitionRecord[] = [
  { year: '2026', title: 'PitchStar Pre-incubation Programme Â· Cohort 5', organisation: 'PitchStar Â· GreenByte Tech Co / AgroLingo AI', description: 'Selected into Cohort 5 of the PitchStar Pre-incubation Programme with GreenByte Tech Co and its flagship product, AgroLingo AI.', status: 'Cohort member', kind: 'Programme selection' },
  { year: '2026', title: 'AISCA Compute Grant Cohort', organisation: 'AISCA Â· AgroLingo AI', description: 'AgroLingo AI was selected for the AISCA Compute Grant cohort, supporting the projectâ€™s continued AI development.', status: 'Project selected', kind: 'Programme selection' },
  { year: '2026', title: 'National Youth Service Corps', organisation: 'NYSC Â· Batch B Stream II', description: 'Currently serving as a corps member in the 2026 Batch B Stream II service year. Expected completion: August 2027.', status: 'Currently serving', kind: 'Professional milestone' },
  { year: '2026', title: 'Virtual Delegate', organisation: 'National Youth Confab Â· North West Zonal Consultation', description: 'Selected to participate virtually in the North West Zonal Consultation held on 9â€“10 October 2026.', status: 'Selected delegate', kind: 'National representation' },
  { year: '2026', title: 'Computational Linguistics Summer Course', organisation: 'Summer computational linguistics programme', description: 'Completed training across computational-linguistics workflows, including data annotation, benchmark development and data analysis.', status: 'Completed', kind: 'Training & certification' },
  { year: '2025', title: 'B.Sc. Computer Science', organisation: 'Federal University Dutse Â· Nigeria', description: 'Completed undergraduate studies in Computer Science. Graduated on 23 December 2025 with Second Class Honours (Upper Division).', status: 'Graduated', kind: 'Education' },
  { year: '2024', title: 'Data Science Bootcamp', organisation: 'Computing Research Acceleration & Innovation Lab (CRAI Lab) Â· Federal University Dutse', description: 'Participated in a Data Science Bootcamp organised through CRAI Lab at Federal University Dutse.', status: 'Participated', kind: 'Training & certification' },
  { year: '2023', title: 'Machine Learning & Artificial Intelligence Bootcamp', organisation: 'Federal University Dutse', description: 'Participated in a bootcamp focused on machine learning and artificial intelligence.', status: 'Participated', kind: 'Training & certification' },
  { year: '2023', title: 'University Delegate', organisation: 'National Association of Computing Students (NACOS) Â· National Summit', description: 'Participated in the NACOS National Summit as one of the delegates representing Federal University Dutse.', status: 'University delegate', kind: 'National representation' },
  { year: '2022â€“2025', title: 'Kaggle Micro-courses', organisation: 'Kaggle', description: 'Completed Kaggle courses in Introduction to Python, Machine Learning and Data Science.', status: 'Courses completed', kind: 'Training & certification' }
]

const recognitionFilters: ('All' | RecognitionKind)[] = [
  'All', 'Education', 'Programme selection', 'Training & certification',
  'National representation', 'Professional milestone',
]

type ExperienceRecord = {
  period: string
  role: string
  organisation: string
  description: string
  category: 'Leadership' | 'Community' | 'Entrepreneurship' | 'National service'
  status?: string
}

const experienceRecords: ExperienceRecord[] = [
  { period: '2026â€“2027', role: 'Corps Member', organisation: 'National Youth Service Corps (NYSC) Â· Batch B Stream II', description: 'Currently undertaking the national service year, with expected completion in August 2027.', category: 'National service', status: 'Currently serving' },
  { period: 'Augustâ€“September 2026', role: 'Secretary General', organisation: 'Muslim Corpers Association of Nigeria (MCAN) Â· Taraba State Â· BII 2026, Sibre Camp', description: 'Served in the associationâ€™s leadership during the NYSC orientation-camp period.', category: 'Leadership' },
  { period: '2024â€“2025', role: 'Head of Class Representatives', organisation: 'Faculty of Computing Â· Federal University Dutse', description: 'Led the faculty class representatives, supporting coordination and communication between class representatives, students and faculty structures.', category: 'Leadership' },
  { period: '2023â€“2024', role: 'Secretary General', organisation: 'Muslim Studentsâ€™ Society of Nigeria (MSSN) Â· Federal University Dutse', description: 'Served in the societyâ€™s executive leadership, contributing to administration, coordination and student service.', category: 'Leadership' },
  { period: '2022â€“2025', role: 'Core Member', organisation: 'Google Developer Student Club (GDSC) Â· Federal University Dutse', description: 'Contributed to the universityâ€™s student developer community and its learning and engagement activities.', category: 'Community' },
  { period: '2023â€“2025', role: 'Volunteer', organisation: 'Google Developer Group (GDG) Dutse', description: 'Supported developer-community activities and engagement as a volunteer.', category: 'Community' },
  { period: '2024â€“2025', role: 'Volunteer', organisation: 'Solana Blockchain Â· Jigawa State', description: 'Contributed to community activities around the Solana blockchain ecosystem in Jigawa State.', category: 'Community' },
  { period: '2025', role: 'Volunteer', organisation: 'TEDx Dutse', description: 'Contributed as a volunteer to TEDx Dutse activities in 2025.', category: 'Community' },
  { period: 'Ongoing', role: 'Founder', organisation: 'GreenByte Tech Co', description: 'Building a technology venture focused on practical digital solutions, including AgroLingo AI.', category: 'Entrepreneurship' }
]

function ExperiencePage() {
  const categories = ['All', 'Leadership', 'Community', 'Entrepreneurship', 'National service'] as const
  const [activeCategory, setActiveCategory] = useState<typeof categories[number]>('All')
  const visibleRecords = activeCategory === 'All'
    ? experienceRecords
    : experienceRecords.filter(record => record.category === activeCategory)

  return (
    <main className="achievements-page">
      <section className="achievements-hero">
        <span className="eyebrow">EXPERIENCE Â· LEADERSHIP Â· COMMUNITY</span>
        <h1>Contributing through<br/><em>leadership and action.</em></h1>
        <p>A record of the roles, responsibilities and communities I have been part ofâ€”from student leadership and developer communities to entrepreneurship and national service.</p>
        <div className="achievements-metrics">
          <span><strong>{String(experienceRecords.length).padStart(2, '0')}</strong> EXPERIENCE RECORDS</span>
          <span><strong>04</strong> AREAS OF CONTRIBUTION</span>
          <span><strong>01</strong> CURRENT NATIONAL SERVICE</span>
        </div>
      </section>
      <section className="achievement-record-section">
        <div className="achievement-section-heading">
          <div><span className="eyebrow">01 Â· ROLES & CONTRIBUTIONS</span><h2>Where I have contributed.</h2></div>
          <p>Explore leadership, community involvement, entrepreneurship and service.</p>
        </div>
        <div className="achievement-filters" role="group" aria-label="Filter experience records">
          {categories.map(category => (
            <button key={category} type="button" className={`achievement-filter ${activeCategory === category ? 'active' : ''}`} onClick={() => setActiveCategory(category)} aria-pressed={activeCategory === category}>{category}</button>
          ))}
        </div>
        <div className="achievement-timeline" aria-live="polite">
          {visibleRecords.map(record => (
            <article className="achievement-record" key={`${record.period}-${record.role}-${record.organisation}`}>
              <div className="achievement-timeline-marker"><span/></div>
              <div className="achievement-record-year">{record.period}</div>
              <div className="achievement-record-content">
                <div className="achievement-record-top">
                  <span className="achievement-record-kind">{record.category}</span>
                  {record.status && <span className="achievement-status recognition-status-shortlisted">{record.status}</span>}
                </div>
                <h3>{record.role}</h3>
                <span className="achievement-organisation">{record.organisation}</span>
                <p>{record.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

function AchievementsPage() {
  const [activeRecognition, setActiveRecognition] = useState<'All' | RecognitionKind>('All')
  const filteredRecords = activeRecognition === 'All'
    ? recognitionRecords
    : recognitionRecords.filter(record => record.kind === activeRecognition)

  const statusClass = (status: string) => {
    if (['Graduated', 'Completed', 'Courses completed'].includes(status)) return 'recognition-status-complete'
    if (status === 'Currently serving') return 'recognition-status-shortlisted'
    return 'recognition-status-selected'
  }

  return (
    <main className="achievements-page">
      <section className="achievements-hero">
        <span className="eyebrow">ACHIEVEMENTS Â· EDUCATION Â· LEADERSHIP</span>
        <h1>Milestones shaped by<br/><em>learning and service.</em></h1>
        <p>A record of academic progress, programme selections, professional development, training and national representation.</p>
        <div className="achievements-metrics">
          <span><strong>{String(recognitionRecords.length).padStart(2, '0')}</strong> RECORDED MILESTONES</span>
          <span><strong>06</strong> RECOGNITION AREAS</span>
          <span><strong>01</strong> COMPUTER SCIENCE DEGREE</span>
        </div>
      </section>
      <section className="achievement-highlight">
        <div className="achievement-highlight-mark" aria-hidden="true"><span className="achievement-degree-mark">BSc</span></div>
        <div className="achievement-highlight-copy">
          <span className="eyebrow">ACADEMIC FOUNDATION Â· 2025</span>
          <h2>B.Sc. Computer Science</h2>
          <p>Federal University Dutse Â· Second Class Honours (Upper Division)</p>
        </div>
        <span className="achievement-highlight-date">23 DEC 2025</span>
      </section>
      <section className="achievement-record-section">
        <div className="achievement-section-heading">
          <div><span className="eyebrow">01 Â· RECOGNITION & MILESTONES</span><h2>A growing record of contribution.</h2></div>
          <p>Filter the record by the type of milestone or responsibility.</p>
        </div>
        <div className="achievement-filters" role="group" aria-label="Filter achievements">
          {recognitionFilters.map(filter => (
            <button key={filter} type="button" className={`achievement-filter ${activeRecognition === filter ? 'active' : ''}`} onClick={() => setActiveRecognition(filter)} aria-pressed={activeRecognition === filter}>{filter}</button>
          ))}
        </div>
        <div className="achievement-timeline" aria-live="polite">
          {filteredRecords.map(record => (
            <article className="achievement-record" key={`${record.year}-${record.title}`}>
              <div className="achievement-timeline-marker"><span/></div>
              <div className="achievement-record-year">{record.year}</div>
              <div className="achievement-record-content">
                <div className="achievement-record-top">
                  <span className="achievement-record-kind">{record.kind}</span>
                  <span className={`achievement-status ${statusClass(record.status)}`}>{record.status}</span>
                </div>
                <h3>{record.title}</h3>
                <span className="achievement-organisation">{record.organisation}</span>
                <p>{record.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

    </main>
  )
}

type JourneyStage = {
  period: string
  phase: string
  title: string
  context: string
  details: string[]
  status: 'Foundation' | 'Completed' | 'Ongoing' | 'In practice'
}

const journeyStages: JourneyStage[] = [
  {
    period: '2023', phase: 'EARLY TECHNICAL EXPLORATION', title: 'Machine Learning & Artificial Intelligence',
    context: 'Machine Learning & AI Bootcamp Â· Federal University Dutse',
    details: ['Introduced to machine learning and artificial intelligence concepts', 'Built an initial foundation for further study in data and intelligent systems'],
    status: 'Completed'
  },
  {
    period: '2024', phase: 'DATA & COMPUTATIONAL PRACTICE', title: 'Data Science foundations',
    context: 'Data Science Bootcamp Â· Computing Research Acceleration & Innovation Lab (CRAI Lab), Federal University Dutse',
    details: ['Participated in structured data science training', 'Developed exposure to working with data and analytical workflows'],
    status: 'Completed'
  },
  {
    period: '2025', phase: 'ACADEMIC FOUNDATION', title: 'Computer Science degree',
    context: 'B.Sc. Computer Science Â· Federal University Dutse',
    details: ['Completed undergraduate study in Computer Science', 'Built a foundation across computing concepts, programming and software development'],
    status: 'Foundation'
  },
  {
    period: 'Course completed', phase: 'SPECIALISED LANGUAGE TECHNOLOGY', title: 'Computational Linguistics Summer Course',
    context: 'Summer training in computational linguistics',
    details: ['Data annotation and preparation', 'Benchmark development and evaluation concepts', 'Data analysis and language-data workflows'],
    status: 'Completed'
  },
  {
    period: '2026â€“', phase: 'STRUCTURED SOFTWARE ENGINEERING', title: 'Golang and software engineering development',
    context: 'Learn2Earn NG Â· Golang Piscine and software engineering fellowship pathway',
    details: ['Developing programming fluency through practical Go exercises', 'Strengthening software engineering habits through structured practice'],
    status: 'Ongoing'
  },
  {
    period: 'Nov 2026â€“', phase: 'INDEPENDENT AI ENGINEERING PRACTICE', title: '100 Days of AI Engineering',
    context: 'A public, evidence-led learning challenge',
    details: ['Working through a structured AI engineering curriculum', 'Maintaining code, exercises and test evidence in GitHub', 'Connecting foundations to production-oriented engineering practice'],
    status: 'In practice'
  }
]

function LearningJourneyPage() {
  const [activeStage, setActiveStage] = useState<'All' | JourneyStage['status']>('All')
  const stages = activeStage === 'All' ? journeyStages : journeyStages.filter(stage => stage.status === activeStage)
  const filters: ('All' | JourneyStage['status'])[] = ['All', 'Foundation', 'Completed', 'Ongoing', 'In practice']

  return (
    <main className="journey-page">
      <section className="journey-hero">
        <span className="eyebrow">LEARNING JOURNEY Â· CONTINUOUS DEVELOPMENT</span>
        <h1>Learning with intention.<br/><em>Growing through practice.</em></h1>
        <p>A developing record of the education, training and independent practice shaping my work across computer science, AI engineering, language technology and software systems.</p>
        <div className="journey-metrics">
          <span><strong>06</strong> LEARNING STAGES</span>
          <span><strong>04</strong> CORE DEVELOPMENT DIRECTIONS</span>
          <span><strong>01</strong> CONTINUOUS LEARNING JOURNEY</span>
        </div>
      </section>

      <section className="journey-principles">
        <div><span className="eyebrow">THE APPROACH</span><h2>Learn the foundations. Apply the knowledge. Keep the evidence.</h2></div>
        <p>This journey is not a list of technologies collected for display. It connects formal education, focused training, deliberate practice and real project work. Progress is described by what has actually been studied or applied.</p>
      </section>

      <section className="journey-timeline-section">
        <div className="achievement-section-heading">
          <div><span className="eyebrow">01 Â· DEVELOPMENT TIMELINE</span><h2>How the learning has evolved.</h2></div>
          <p>Filter the stages by their current learning status.</p>
        </div>
        <div className="achievement-filters" role="group" aria-label="Filter learning journey">
          {filters.map(filter => <button key={filter} type="button" className={`achievement-filter ${activeStage === filter ? 'active' : ''}`} onClick={() => setActiveStage(filter)} aria-pressed={activeStage === filter}>{filter}</button>)}
        </div>
        <div className="achievement-timeline" aria-live="polite">
          {stages.map(stage => (
            <article className="achievement-record journey-record" key={`${stage.period}-${stage.title}`}>
              <div className="achievement-timeline-marker"><span/></div>
              <div className="achievement-record-year">{stage.period}</div>
              <div className="achievement-record-content">
                <div className="achievement-record-top"><span className="achievement-record-kind">{stage.phase}</span><span className={`achievement-status ${stage.status === 'Completed' || stage.status === 'Foundation' ? 'recognition-status-complete' : 'recognition-status-selected'}`}>{stage.status}</span></div>
                <h3>{stage.title}</h3>
                <span className="achievement-organisation">{stage.context}</span>
                <ul className="journey-detail-list">{stage.details.map(detail => <li key={detail}>{detail}</li>)}</ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="journey-directions">
        <div className="achievement-section-heading"><div><span className="eyebrow">02 Â· CURRENT DEVELOPMENT DIRECTIONS</span><h2>What I am building towards.</h2></div><p>Long-term capability areas guiding continued study and practical work.</p></div>
        <div className="journey-direction-grid">
          <article><span>01</span><h3>AI & machine learning</h3><p>Machine learning foundations, deep learning, LLM systems and practical AI engineering.</p></article>
          <article><span>02</span><h3>Language technology</h3><p>Natural language processing, computational linguistics and low-resource language research, including Hausa.</p></article>
          <article><span>03</span><h3>Data engineering & research</h3><p>Data quality, annotation, evaluation, benchmarks, analytical methods and reproducible experiments.</p></article>
          <article><span>04</span><h3>Software engineering</h3><p>Programming, system design, testing, maintainability and dependable production-oriented software.</p></article>
        </div>
      </section>

      <section className="journey-evidence">
        <div><span className="eyebrow">03 Â· LEARNING IN PRACTICE</span><h2>Knowledge becomes stronger when it is applied.</h2><p>Selected projects provide practical contexts for connecting study with implementationâ€”from AgroLingo AI and Hausa agricultural NLP to HifzMate and personal AI systems.</p></div>
        <div className="journey-evidence-links"><NavLink to="/projects" className="text-link">Explore projects <Icon name="arrow" size={15}/></NavLink><NavLink to="/research" className="text-link">Explore research directions <Icon name="arrow" size={15}/></NavLink><NavLink to="/skills" className="text-link">View technical skills <Icon name="arrow" size={15}/></NavLink></div>
      </section>
    </main>
  )
}

type ProjectRecord = {
  slug: string
  name: string
  category: string
  status: string
  statusTone: 'active' | 'exploratory' | 'foundation' | 'paused'
  summary: string
  problem: string
  approach: string
  work: string[]
  stack: string[]
  next: string[]
  relationship?: string
  featured?: boolean
  logo: string
}

const projects: ProjectRecord[] = [
  {
    slug: 'agrolingo-ai', name: 'AgroLingo AI', category: 'AGRICULTURAL AI Â· NLP', status: 'Active development', statusTone: 'active', featured: true, logo: agroLingoLogo,
    summary: 'A Hausa and English AI assistant designed to make useful agricultural knowledge more accessible to farmers and agricultural communities.',
    problem: 'Smallholder farmers can face barriers when seeking timely, understandable agricultural guidance. Language, fragmented information and limited access to specialised support can make it harder to act on reliable knowledge.',
    approach: 'AgroLingo explores a language-accessible agricultural assistant that brings together conversational AI and structured agricultural knowledge. The project places particular emphasis on Hausa and English, with data quality and grounded responses as important research concerns.',
    work: ['Flutter application experience and farmer-facing workflows', 'Agricultural knowledge and Hausaâ€“English dataset development', 'Exploration of retrieval-augmented generation and evidence-grounded responses', 'Research into agricultural question answering, terminology and evaluation'],
    stack: ['Flutter', 'Llama models', 'Python', 'RAG research', 'Agricultural NLP'],
    next: ['Continue validating and curating primary agricultural data', 'Strengthen retrieval and answer evaluation', 'Document system architecture and measurable model behaviour', 'Test workflows with relevant agricultural users']
  },
  {
    slug: 'agrochainx', name: 'AgroChainX', category: 'WEB3 Â· AGRICULTURE', status: 'MVP Â· paused', statusTone: 'paused', logo: agroChainXLogo,
    summary: 'A Web3-oriented agricultural MVP exploring farmer onboarding and verifiable digital identity with Aptos. Development was paused before the wider platform was completed.',
    problem: 'Agricultural ecosystems involve many participants and records. AgroChainX explored whether blockchain-backed farmer identity could provide a foundation for more verifiable agricultural information and future traceability.',
    approach: 'Conceived as a simpler Web3-focused companion to the agricultural direction behind AgroLingo AI. The documented MVP centred on farmer onboarding and an Aptos-backed FarmerProfile flow, rather than a complete farm-management, AI or supply-chain platform.',
    work: [
      'Flutter mobile onboarding experience for farmer registration',
      'FastAPI backend connecting the mobile app with data and blockchain services',
      'MongoDB Atlas for application-side user and profile data',
      'Aptos account creation and funding flow documented in the MVP',
      'Move module defining an on-chain FarmerProfile resource, with registration demonstrated in the hackathon MVP'
    ],
    stack: ['Flutter', 'FastAPI', 'Python', 'MongoDB Atlas', 'Aptos', 'Move'],
    next: [
      'Reassess the project scope before resuming development',
      'Verify and document the exact working state of the existing MVP',
      'Decide whether to continue with farmer identity or narrow the product further',
      'Treat crop management, AI insights, QR traceability and marketplace features as future work'
    ],
    relationship: 'AgroChainX is a simpler, Web3-focused agricultural companion to AgroLingo AI. It explored Aptos-based farmer identity; it was not a blockchain integration built into AgroLingo. The project reached an MVP/hackathon-demo stage and was later paused before the broader platform was completed.'
  },
  {
    slug: 'hifzmate', name: 'HifzMate', category: 'EDTECH Â· QURAN MEMORISATION', status: 'Active development', statusTone: 'active', logo: hifzMateLogo,
    summary: 'A Quran memorisation companion focused on helping learners organise revision, track progress and build consistent memorisation habits.',
    problem: 'Memorisation requires regular revision and a dependable way to track what has been learned. Learners benefit from tools that make practice structured and progress visible.',
    approach: 'HifzMate combines a web application foundation with memorisation workflows and spaced-repetition concepts. Its design includes distinct learning modes and recitation-linked support.',
    work: ['React-based web experience and Node/Express API foundation', 'MongoDB-backed application architecture', 'SM-2 spaced-repetition approach for revision scheduling', 'Exploration of timestamp mapping for ayah-level recitation playback', 'Gamified learning and partner-mode concepts'],
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Vite', 'SM-2'],
    next: ['Continue stabilising core memorisation workflows', 'Validate scheduling and progress behaviour', 'Improve recitation timestamp accuracy', 'Test usability across desktop and mobile']
  },
  {
    slug: 'kx-sanctuary-os', name: 'KX Sanctuary OS', category: 'PERSONAL AI Â· AGENT SYSTEMS', status: 'Architecture and foundation work', statusTone: 'foundation', logo: kxSanctuaryLogo,
    summary: 'A personal AI operating environment envisioned to support research, software development, project coordination and tool-assisted workflows.',
    problem: 'Complex technical work often spans separate tools, files, projects and knowledge sources. KX Sanctuary OS explores a more unified environment for coordinating that work.',
    approach: 'The project is being rebuilt around a governed architecture, persistent data foundations, explicit backend contracts and a modular agent-and-skills direction. The long-term vision includes computer operation, research and multimodal workflows.',
    work: ['Project governance and engineering documentation baseline', 'Persistent data foundation planning with PostgreSQL and Prisma', 'Backend contracts and unified experience architecture work', 'Roadmap covering orchestration, skills, memory, research and device workflows'],
    stack: ['TypeScript', 'React', 'Node.js', 'Prisma', 'PostgreSQL', 'Agent systems'],
    next: ['Complete and verify the persistent data foundation', 'Implement backend contracts and core application workflows', 'Build safe, permission-aware agent orchestration', 'Add memory, research and computer-operation capabilities incrementally']
  }
]

function ProjectsPage() {
  return (
    <main className="projects-page">
      <section className="projects-heading">
        <span className="eyebrow">SELECTED WORK Â· ENGINEERING IN PRACTICE</span>
        <h1>Ideas explored.<br/><em>Systems being built.</em></h1>
        <p>Four distinct projects spanning agricultural AI, Web3, learning technology and personal AI systems. Their profiles distinguish implemented MVP work, active development, foundation work and future plans.</p>
        <div className="projects-summary"><span><strong>04</strong> PROJECTS</span><span><strong>04</strong> DISTINCT PROJECTS</span><span><strong>01</strong> CONNECTED AGRICULTURE ECOSYSTEM</span></div>
      </section>
      <section className="project-grid" aria-label="Selected projects">
        {projects.map((project, index) => (
          <article className={`project-card ${project.featured ? 'project-card-featured' : ''}`} key={project.slug}>
            <div className={`project-art project-art-${project.slug}`}><span className="project-art-index">0{index + 1}</span><span className="project-art-symbol"><img src={project.logo} alt={`${project.name} logo`} /></span><span className="project-art-line" aria-hidden="true"/><span className="project-art-label">{project.category}</span></div>
            <div className="project-card-body">
              <div className="project-card-meta"><span className={`project-status status-${project.statusTone}`}>{project.status}</span><span className="project-number">PROJECT / 0{index + 1}</span></div>
              <h2>{project.name}</h2><p>{project.summary}</p>
              {project.relationship && <div className="project-relationship"><span>CONNECTED CONCEPT</span>{project.relationship}</div>}
              <div className="project-tags">{project.stack.slice(0, 4).map(tag=><span key={tag}>{tag}</span>)}</div>
              <NavLink to={`/projects/${project.slug}`} className="project-open">Explore project <Icon name="arrow" size={15}/></NavLink>
            </div>
          </article>
        ))}
      </section>
      <section className="projects-note"><span className="eyebrow">ENGINEERING TRANSPARENCY</span><p>Project descriptions reflect the current scope and known development work. Planned capabilities are labelled as future work; no unverified metrics, deployments or production claims are implied.</p></section>
    </main>
  )
}

function ProjectDetailPage() {
  const location = useLocation()
  const slug = location.pathname.split('/').filter(Boolean).at(-1)
  const project = projects.find(item => item.slug === slug)
  if (!project) return <Navigate to="/projects" replace/>
  return (
    <main className="project-detail-page">
      <NavLink to="/projects" className="project-back"><Icon name="arrow" size={14}/> All projects</NavLink>
      <section className="project-detail-hero">
        <div><span className="eyebrow">{project.category}</span><h1>{project.name}</h1><p>{project.summary}</p><span className={`project-status status-${project.statusTone}`}>{project.status}</span></div>
        <div className={`project-detail-art project-art-${project.slug}`}><img src={project.logo} alt={`${project.name} logo`} /></div>
      </section>
      {project.relationship && <div className="project-detail-relationship"><strong>How it relates to AgroLingo AI</strong><p>{project.relationship}</p></div>}
      <section className="project-detail-grid">
        <article className="project-detail-section"><span className="eyebrow">01 Â· THE PROBLEM</span><h2>Why this project exists</h2><p>{project.problem}</p></article>
        <article className="project-detail-section"><span className="eyebrow">02 Â· THE APPROACH</span><h2>How I am approaching it</h2><p>{project.approach}</p></article>
        <article className="project-detail-section"><span className="eyebrow">03 Â· WORK & IMPLEMENTATION</span><h2>What the work includes</h2><ul>{project.work.map(item=><li key={item}>{item}</li>)}</ul></article>
        <article className="project-detail-section"><span className="eyebrow">04 Â· TECHNOLOGY</span><h2>Tools and concepts</h2><div className="project-tags project-detail-tags">{project.stack.map(item=><span key={item}>{item}</span>)}</div></article>
        <article className="project-detail-section project-detail-next"><span className="eyebrow">05 Â· NEXT STEPS</span><h2>Where the project goes next</h2><ul>{project.next.map(item=><li key={item}>{item}</li>)}</ul></article>
      </section>
      <section className="project-detail-footer"><span>AECC Â· PROJECT RECORD</span><NavLink to="/projects">Explore other projects <Icon name="arrow" size={14}/></NavLink></section>
    </main>
  )
}

function PublicPage({ title }: { title: string }) {
  return (
    <main className="public-placeholder">
      <span className="eyebrow">PROFESSIONAL PORTFOLIO</span>
      <h1>{title}</h1>
      <p>This section will contain reviewed, approved professional information. No unverified personal details or private workspace records are published.</p>
      <NavLink to="/" className="text-link">Return to portfolio home <Icon name="arrow" size={15}/></NavLink>
    </main>
  )
}

function ContactPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [draftStatus, setDraftStatus] = useState('')

  async function handleDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const draft = [
      'Hello Halifa,',
      '',
      message.trim(),
      '',
      `Name: ${name.trim()}`,
      email.trim() ? `Email: ${email.trim()}` : ''
    ].filter(Boolean).join('\n')

    try {
      await navigator.clipboard.writeText(draft)
      setDraftStatus('Your message draft has been copied. Open LinkedIn and paste it into a message.')
    } catch {
      setDraftStatus('Clipboard access is unavailable in this browser. You can contact me directly through LinkedIn.')
    }
  }

  return (
    <main className="contact-page">
      <section className="contact-hero">
        <span className="eyebrow">CONTACT Â· PROFESSIONAL CONNECTIONS</span>
        <h1>Good work begins<br/><em>with a conversation.</em></h1>
        <p className="contact-lead">I welcome thoughtful conversations around AI engineering, software development, language technology and research. If you have a meaningful problem to explore or an idea to build, let's connect.</p>
        <div className="contact-status"><span className="contact-status-dot"/><span>Open to relevant conversations and collaboration</span></div>
      </section>

      <section className="contact-main-grid">
        <div className="contact-opportunities">
          <span className="eyebrow">WHAT I'M INTERESTED IN</span>
          <h2>Areas for collaboration.</h2>
          <div className="contact-interest-list">
            <article><span>01</span><div><h3>AI &amp; software engineering</h3><p>Building practical AI-enabled products, dependable applications and useful developer tools.</p></div></article>
            <article><span>02</span><div><h3>Language technology &amp; NLP</h3><p>Low-resource language research, Hausa NLP, dataset development and evaluation.</p></div></article>
            <article><span>03</span><div><h3>Applied research</h3><p>Collaborative investigation, reproducible experiments and evidence-grounded technical work.</p></div></article>
            <article><span>04</span><div><h3>Technology &amp; innovation</h3><p>Purposeful product development, early-stage ideas and community-oriented technology.</p></div></article>
          </div>

          <div className="contact-social-block">
            <span className="eyebrow">PROFESSIONAL PROFILES</span>
            <a href="https://www.linkedin.com/in/rabiu-halifa-ibrahim/" target="_blank" rel="noreferrer" className="contact-social-link">
              <span className="contact-social-icon">in</span><span><strong>LinkedIn</strong><small>Connect and start a professional conversation</small></span><Icon name="external" size={16}/>
            </a>
            <a href="https://github.com/Rhibrahim15" target="_blank" rel="noreferrer" className="contact-social-link">
              <span className="contact-social-icon contact-github">GH</span><span><strong>GitHub</strong><small>Explore repositories and engineering work</small></span><Icon name="external" size={16}/>
            </a>
          </div>
        </div>

        <aside className="contact-message-panel">
          <span className="eyebrow">START A CONVERSATION</span>
          <h2>What would you like to discuss?</h2>
          <p>This form prepares a message for you to send through LinkedIn. It does not submit or store your information on this website.</p>
          <form className="contact-draft-form" onSubmit={handleDraft}>
            <label htmlFor="contact-name">Your name</label>
            <input id="contact-name" name="name" autoComplete="name" value={name} onChange={event => setName(event.target.value)} placeholder="How should I address you?" required/>
            <label htmlFor="contact-email">Email <span>(optional)</span></label>
            <input id="contact-email" name="email" type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com"/>
            <label htmlFor="contact-message">Your message</label>
            <textarea id="contact-message" name="message" value={message} onChange={event => setMessage(event.target.value)} placeholder="Share a little context about your idea, question or opportunity..." rows={6} required/>
            <button type="submit" className="button button-primary">Prepare message <Icon name="arrow" size={15}/></button>
            {draftStatus && <p className="contact-draft-status" role="status">{draftStatus}</p>}
          </form>
          <a className="contact-direct-link" href="https://www.linkedin.com/in/rabiu-halifa-ibrahim/" target="_blank" rel="noreferrer">Or message me directly on LinkedIn <Icon name="arrow" size={14}/></a>
        </aside>
      </section>

      <section className="contact-bottom-note">
        <div><span className="eyebrow">A NOTE ON CONTACT</span><h2>Clarity, curiosity and mutual respect.</h2><p>I value purposeful communication. A short introduction and a little context about what you have in mind are always helpful.</p></div>
        <NavLink to="/projects" className="button button-outline">Explore my work <Icon name="arrow" size={15}/></NavLink>
      </section>
    </main>
  )
}

function App() {
  const location = useLocation()
  const isWorkspace = location.pathname.startsWith('/workspace')
  return isWorkspace ? <WorkspaceLayout/> : <PortfolioLayout/>
}

export default App
