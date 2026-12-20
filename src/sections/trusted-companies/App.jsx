const companies = [
  {name:'Shopify', image:'https://assets.21st.dev/42nd/studio/6b71346f96cf392a55cb729240038a255137cf976a2a96cd5c56884d631f9523/assets/1.png'},
  {name:'Lovable', image:'https://assets.21st.dev/42nd/studio/6b71346f96cf392a55cb729240038a255137cf976a2a96cd5c56884d631f9523/assets/12.png', story:'https://www.firecrawl.dev/blog/firecrawl-lovable-integration'},
  {name:'Canva', image:'https://assets.21st.dev/42nd/studio/6b71346f96cf392a55cb729240038a255137cf976a2a96cd5c56884d631f9523/assets/7.png'},
  {name:'Zapier', image:'https://assets.21st.dev/42nd/studio/6b71346f96cf392a55cb729240038a255137cf976a2a96cd5c56884d631f9523/assets/3.png', story:'https://www.firecrawl.dev/blog/how-zapier-uses-firecrawl-to-power-chatbots'},
  {name:'Apple', image:'https://assets.21st.dev/42nd/studio/6b71346f96cf392a55cb729240038a255137cf976a2a96cd5c56884d631f9523/assets/16.png'},
  {name:'Replit', image:'https://assets.21st.dev/42nd/studio/6b71346f96cf392a55cb729240038a255137cf976a2a96cd5c56884d631f9523/assets/22.png', story:'https://www.firecrawl.dev/blog/how-replit-uses-firecrawl-to-power-ai-agents'},
  {name:'Alibaba', image:'https://assets.21st.dev/42nd/studio/6b71346f96cf392a55cb729240038a255137cf976a2a96cd5c56884d631f9523/assets/2.png'},
  {name:'PHMG', image:'https://assets.21st.dev/42nd/studio/6b71346f96cf392a55cb729240038a255137cf976a2a96cd5c56884d631f9523/assets/5.png'},
  {name:'DoorDash', image:'https://assets.21st.dev/42nd/studio/6b71346f96cf392a55cb729240038a255137cf976a2a96cd5c56884d631f9523/assets/17.png'},
  {name:'Gamma', image:'https://assets.21st.dev/42nd/studio/6b71346f96cf392a55cb729240038a255137cf976a2a96cd5c56884d631f9523/assets/6.png', story:'https://www.firecrawl.dev/blog/how-gamma-supercharges-onboarding-with-firecrawl'},
  {name:'You.com', image:'https://assets.21st.dev/42nd/studio/6b71346f96cf392a55cb729240038a255137cf976a2a96cd5c56884d631f9523/assets/4.png'},
  {name:'Sprinklr', image:'https://assets.21st.dev/42nd/studio/6b71346f96cf392a55cb729240038a255137cf976a2a96cd5c56884d631f9523/assets/8.png'},
  {name:'Cognism', image:'https://assets.21st.dev/42nd/studio/6b71346f96cf392a55cb729240038a255137cf976a2a96cd5c56884d631f9523/assets/9.png'},
  {name:'Ada', image:'https://assets.21st.dev/42nd/studio/6b71346f96cf392a55cb729240038a255137cf976a2a96cd5c56884d631f9523/assets/10.png'},
  {name:'11x', image:'https://assets.21st.dev/42nd/studio/6b71346f96cf392a55cb729240038a255137cf976a2a96cd5c56884d631f9523/assets/11.png', story:'https://www.firecrawl.dev/blog/how-11x-automates-prospect-research-with-firecrawl'},
  {name:'Botpress', image:'https://assets.21st.dev/42nd/studio/6b71346f96cf392a55cb729240038a255137cf976a2a96cd5c56884d631f9523/assets/13.png', story:'https://www.firecrawl.dev/blog/how-botpress-enhances-knowledge-base-creation-with-firecrawl'},
  {name:'Aleph Alpha', image:'https://assets.21st.dev/42nd/studio/6b71346f96cf392a55cb729240038a255137cf976a2a96cd5c56884d631f9523/assets/14.png'},
  {name:'Sierra', image:'https://assets.21st.dev/42nd/studio/6b71346f96cf392a55cb729240038a255137cf976a2a96cd5c56884d631f9523/assets/15.png'}
];
function Corners(){return <div className="corners" aria-hidden="true">{[0,1,2,3].map(i=><svg key={i} className={'corner corner-'+i} fill="none" height="11" width="11" viewBox="0 0 11 11"><path d="M11 1L11 11L10 11L10 7C10 3.68629 7.31371 1 4 1L0 1L0 0L11 0L11 1Z" fill="var(--line)"/></svg>)}</div>}
function Company({company,duplicate}){
 const content=<><img src={company.image} alt={company.name} draggable="false"/>{company.story&&<><div className="hover-tint"/><div className="story-label"><span>Read story</span><svg width="8" height="8" viewBox="0 0 8 8" fill="none"><path d="M1 7L7 1M7 1H2.5M7 1V5.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/></svg></div></>}</>;
 return company.story?<a className="company story" href={company.story} aria-label={`Read ${company.name}'s story`} tabIndex={duplicate?-1:0}>{content}</a>:<div className="company">{content}</div>
}
export default function App(){return <main><section className="trusted-section" aria-label="Trusted companies"><div className="trusted-inner"><div className="trusted-copy"><Corners/><p>Trusted by <span>150,000+ <br/> companies</span> of all sizes</p></div><div className="logo-window"><Corners/><div className="logo-clip"><div className="logo-track">{[0,1].map(copy=><div className="logo-group" key={copy} aria-hidden={copy?true:undefined}>{companies.map(company=><Company key={company.name} company={company} duplicate={copy===1}/>)}</div>)}</div></div></div></div></section></main>}
