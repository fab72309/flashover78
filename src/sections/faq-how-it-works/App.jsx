import {useLayoutEffect, useRef, useState} from 'react';
import faqs from './faqs.json';
function Question({item}) {
  const [open, setOpen] = useState(false);
  const inner = useRef(null);
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => setHeight(inner.current.scrollHeight));
    observer.observe(inner.current);
    return () => observer.disconnect();
  }, []);
  return <article className="question" id={item.id}>
    <button aria-expanded={open} aria-controls={`${item.id}-answer`} onClick={() => setOpen(!open)}>
      <span>{item.q}</span>
      <svg className={open ? 'chevron open' : 'chevron'} fill="none" height="18" viewBox="0 0 18 18" width="18" aria-hidden="true"><path d="M6 7.5L9 10.5L12 7.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeOpacity=".56" strokeWidth="1.25"/></svg>
    </button>
    <div className="answer" id={`${item.id}-answer`} inert={!open} style={{height: open ? height : 0}}>
      <div ref={inner}><div className="answer-divider"/><div className="answer-copy">{item.a}</div></div>
      <div className="fade"/>
    </div>
  </article>;
}
export default function App() {
  return <main><section className="faq-section" aria-labelledby="faq-heading">
    <div className="title-column"><h1 id="faq-heading">How It Works</h1>
      <svg className="junction" fill="none" height="21" viewBox="0 0 22 21" width="22" aria-hidden="true"><path d="M10.5 4C10.5 7.31371 7.81371 10 4.5 10H0.5V11H4.5C7.81371 11 10.5 13.6863 10.5 17V21H11.5V17C11.5 13.6863 14.1863 11 17.5 11H21.5V10H17.5C14.1863 10 11.5 7.31371 11.5 4V0H10.5V4Z" fill="#ededed"/></svg>
    </div>
    <div className="questions">{faqs.map(item => <Question key={item.id} item={item}/>)}</div>
  </section></main>;
}
