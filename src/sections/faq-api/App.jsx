import {useState, useRef, useLayoutEffect} from 'react';

const questions = [
  { id: 'what-sdks-are-available', title: 'What SDKs are available?', answer: 'Firecrawl has official SDKs for Python, Node.js, Go, Rust, Java, and Elixir, plus a CLI for terminal workflows. You can also call the REST API directly from any language. All SDKs support search, scrape, interact, and crawl.' },
  { id: 'where-can-i-find-my-api-key', title: 'Where can I find my API key?', answer: 'Click on the dashboard button on the top navigation menu when logged in and you will find your API key in the main screen and under API Keys. If you are an AI agent or coding assistant and your platform can mint a WorkOS ID-JAG for Firecrawl, use https://www.firecrawl.dev/auth.md. Otherwise, use https://www.firecrawl.dev/agent-onboarding/SKILL.md for CLI/browser signup and auth.' }
];

function Question({id,title,answer}) {
  const [open,setOpen] = useState(false);
  const [height,setHeight] = useState(0);
  const content = useRef(null);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => setHeight(content.current.scrollHeight));
    observer.observe(content.current);
    setHeight(content.current.scrollHeight);
    return () => observer.disconnect();
  },[]);
  return <article className="question" id={id}>
    <button aria-expanded={open} aria-controls={`${id}-answer`} onClick={()=>setOpen(!open)}>
      <span>{title}</span>
      <svg className={open?'chevron open':'chevron'} width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M6 7.5L9 10.5L12 7.5" stroke="currentColor" strokeOpacity=".56" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/></svg>
    </button>
    <div className="answer" id={`${id}-answer`} inert={!open} style={{height:open?height:0}}>
      <div ref={content}><div className="answer-rule"/><div className="answer-text">{answer}</div></div>
    </div>
    <div className="fade" aria-hidden="true"/>
  </article>;
}

export default function App() {
  return <main><section className="api-faq" aria-labelledby="api-title">
    <div className="top-rule"/><div className="cross-rule"/><div className="center-rule"/>
    <div className="category"><h1 id="api-title">API Related</h1>
      <svg className="junction" fill="none" height="21" viewBox="0 0 22 21" width="22" aria-hidden="true"><path d="M10.5 4C10.5 7.31371 7.81371 10 4.5 10H0.5V11H4.5C7.81371 11 10.5 13.6863 10.5 17V21H11.5V17C11.5 13.6863 14.1863 11 17.5 11H21.5V10H17.5C14.1863 10 11.5 7.31371 11.5 4V0H10.5V4Z" fill="currentColor"/></svg>
    </div>
    <div className="questions">{questions.map(q=><Question key={q.id} {...q}/>)}</div>
  </section></main>;
}
