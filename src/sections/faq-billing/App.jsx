import React, {useLayoutEffect, useRef, useState} from 'react';
import questions from './faq.json';
function Question({item}) {
  const [open, setOpen] = useState(false);
  const [height, setHeight] = useState(0);
  const content = useRef(null);
  useLayoutEffect(() => {
    const measure = () => setHeight(content.current.scrollHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(content.current);
    return () => observer.disconnect();
  }, []);
  return <div className="question" id={item.id}>
    <button aria-expanded={open} aria-controls={`${item.id}-answer`} onClick={() => setOpen(!open)}>
      <span>{item.q}</span>
      <svg className={open ? 'chevron open' : 'chevron'} fill="none" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M6 7.5L9 10.5L12 7.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeOpacity=".56" strokeWidth="1.25"/></svg>
    </button>
    <div id={`${item.id}-answer`} className="answer" inert={!open} style={{height:open ? height : 0}}>
      <div ref={content}><div className="answer-rule"/><div className="answer-copy" dangerouslySetInnerHTML={{__html:item.answer}}/></div>
      <div className="fade"/>
    </div>
  </div>;
}
export default function App() {
  return <main><section className="billing" aria-label="Billing frequently asked questions">
    <div className="top-rule"/><div className="heading-rule"/><div className="center-rule"/>
    <div className="heading-column"><h1>Billing</h1>
      <svg className="junction" fill="none" width="22" height="21" viewBox="0 0 22 21" aria-hidden="true"><path d="M10.5 4C10.5 7.31371 7.81371 10 4.5 10H0.5V11H4.5C7.81371 11 10.5 13.6863 10.5 17V21H11.5V17C11.5 13.6863 14.1863 11 17.5 11H21.5V10H17.5C14.1863 10 11.5 7.31371 11.5 4V0H10.5V4Z" fill="currentColor"/></svg>
    </div>
    <div className="questions">{questions.map(item=><Question key={item.id} item={item}/>)}</div>
  </section></main>;
}
