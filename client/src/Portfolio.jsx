import { useEffect, useState } from 'react';
import Globe from './Globe.jsx';
import Contact from './Contact.jsx';
import me from './data.js';
import { api } from './api.js';

function useTyping(words) {
  const [s, set] = useState({ i: 0, n: 0, d: 1 });
  useEffect(() => {
    const len = words[s.i].length;
    const wait = s.n === len && s.d > 0 ? 1400 : s.d > 0 ? 90 : 40;
    const t = setTimeout(() => set(({ i, n, d }) => {
      if (n === len && d > 0) return { i, n, d: -1 };
      if (n === 0 && d < 0) return { i: (i + 1) % words.length, n: 0, d: 1 };
      return { i, n: n + d, d };
    }), wait);
    return () => clearTimeout(t);
  }, [s, words]);
  return words[s.i].slice(0, s.n);
}

const tilt = e => {
  const el = e.currentTarget, r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
  el.style.transform = `perspective(600px) rotateY(${x * 18}deg) rotateX(${-y * 18}deg) scale(1.03)`;
};
const flat = e => { e.currentTarget.style.transform = ''; };

function Story({ p, close }) {
  useEffect(() => {
    const key = e => e.key === 'Escape' && close();
    addEventListener('keydown', key);
    document.body.style.overflow = 'hidden';
    return () => { removeEventListener('keydown', key); document.body.style.overflow = ''; };
  }, [close]);
  return (
    <div className="overlay" onClick={close}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={p.title} onClick={e => e.stopPropagation()}>
        <button className="x" onClick={close} aria-label="Band karo">×</button>
        <h3>{p.title}</h3>
        {p.image && <img src={p.image} alt={p.title} />}
        {[['Problem', p.problem], ['Maine kya kiya', p.work], ['Sabse mushkil hissa', p.challenge]].map(([h, t]) =>
          t && <div key={h}><h4>{h}</h4><p>{t}</p></div>)}
        {p.flow?.length > 0 && <>
          <h4>Kaise kaam karta hai</h4>
          <div className="flow">{p.flow.map((f, i) => <span key={i} style={{ animationDelay: `${i * 0.5}s` }}>{f}</span>)}</div>
        </>}
        <div className="row">
          {p.live && <a className="btn" href={p.live} target="_blank" rel="noreferrer">Live demo</a>}
          {p.github && <a className="btn pink" href={p.github} target="_blank" rel="noreferrer">GitHub</a>}
        </div>
      </div>
    </div>
  );
}

function Recruiter({ projects, exit }) {
  return (
    <main className="recruiter">
      <button className="btn" onClick={exit}>← Full 3D version</button>
      <h1>{me.name}</h1>
      <p><b>{me.roles[0]}</b>. {me.tagline}</p>
      <p><a href={`mailto:${me.email}`}>{me.email}</a> · <a href={me.github}>GitHub</a> · <a href={me.linkedin}>LinkedIn</a>{me.resumeUrl && <> · <a href={me.resumeUrl} download>Resume</a></>}</p>
      <h2>Skills</h2><p>{me.skills.join(', ')}</p>
      <h2>Experience</h2>
      <ul>{me.experience.map(e => <li key={e.time}><b>{e.role}</b>, {e.company} ({e.time}). {e.result}</li>)}</ul>
      <h2>Top projects</h2>
      <ul>{projects.slice(0, 3).map(p => <li key={p._id}><b>{p.title}</b>: {p.summary}{p.live && <> <a href={p.live}>Live</a></>}{p.github && <> <a href={p.github}>Code</a></>}</li>)}</ul>
    </main>
  );
}

export default function Portfolio() {
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState('Projects load ho rahe hain...');
  const [open, setOpen] = useState(null);
  const [quick, setQuick] = useState(false);
  const typed = useTyping(me.roles);

  useEffect(() => {
    document.title = `${me.name} | ${me.roles[0]}`;
    api('/projects').then(d => { setProjects(d); setStatus(d.length ? '' : 'Jald hi projects aayenge.'); })
      .catch(() => setStatus('Projects load nahi ho paye. Page refresh karo.'));
    if (!sessionStorage.getItem('visited')) api('/visit', { method: 'POST' }).then(() => sessionStorage.setItem('visited', '1')).catch(() => {});
  }, []);

  useEffect(() => {
    if (quick) return;
    const io = new IntersectionObserver(list => list.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [quick, projects]);

  if (quick) return <Recruiter projects={projects} exit={() => setQuick(false)} />;

  return (
    <>
      <nav>
        <b><a href="#"><img src="/logo.svg" alt={me.name} height="38" /></a>  </b>
        <div>
          <a href="#about">About</a><a href="#projects">Projects</a><a href="#contact">Contact</a>
          <button onClick={() => { setQuick(true); scrollTo(0, 0); }}>⚡ Recruiter mode</button>
        </div>
      </nav>

      <header className="hero">
        <Globe />
        <div className="intro">
          <p className="hello">Hello, I am</p>
          <h1>{me.name}</h1>
          <p className="typed">{typed}<i>|</i></p>
          <p className="tag">{me.tagline}</p>
          <div className="row"><a className="btn" href="#projects">View my work</a><a className="btn pink" href="#contact">Contact me</a></div>
        </div>
      </header>

      <div className="marquee"><div>{[0, 1].map(k => <span key={k}>{me.skills.join('  ✦  ')}  ✦  </span>)}</div></div>


      {/*education data yaha data aa raha hai eduaction objects se*/}
<section className="reveal">
  <h2>Education</h2>

  <div className="timeline">
    {me.education.map((edu, index) => (
      <div key={index}>
        <h3>{edu.degree}</h3>
        <small>{edu.year}</small>
        <p>{edu.college}</p>
      </div>
    ))}
  </div>
</section>

     
      <section id="about" className="reveal">
        <h2>About me</h2><p>{me.about}</p>
        <div className="grid">{me.stats.map(([n, l]) => <div className="card stat" key={l}><b>{n}</b>{l}</div>)}</div>
      </section>

      <section id="projects" className="reveal">
        <h2>Projects</h2>
        {status && <p>{status}</p>}
        <div className="grid">{projects.map(p => (
          <button className="card" key={p._id} onClick={() => setOpen(p)} onPointerMove={tilt} onPointerLeave={flat}>
            {p.image && <img src={p.image} alt="" />}
            <h3>{p.title}</h3><p>{p.summary}</p>
            <div className="chips">{p.tech.map(t => <span key={t}>{t}</span>)}</div>
            <small>Andar ki kahani →</small>
          </button>))}
        </div>
      </section>

      <section className="reveal">
        <h2>Experience</h2>
        <div className="timeline">{me.experience.map(e => (
          <div key={e.time}><h3>{e.role}</h3><small>{e.time} · {e.company}</small><p>{e.result}</p></div>))}
        </div>
      </section>

      <Contact />
      <footer><a href={me.github} target="_blank" rel="noreferrer">GitHub</a><a href={me.linkedin} target="_blank" rel="noreferrer">LinkedIn</a><a href={`mailto:${me.email}`}>Email</a></footer>
      {open && <Story p={open} close={() => setOpen(null)} />}
    </>
  );
}
