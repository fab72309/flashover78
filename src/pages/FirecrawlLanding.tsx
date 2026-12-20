// Captured Firecrawl sections, preserved in their supplied order.
import { useEffect } from 'react';
import AnnouncementAndNavigation from '../sections/announcement-and-navigation/App.jsx';
import '../sections/announcement-and-navigation/style.css';
import HeroAndScraping from '../sections/hero-and-scraping/App.jsx';
import '../sections/hero-and-scraping/style.css';
import TrustedCompanies from '../sections/trusted-companies/App.jsx';
import '../sections/trusted-companies/style.css';
import StartSearchingToday from '../sections/start-searching-today/App.jsx';
import '../sections/start-searching-today/style.css';
import FastReliableToken from '../sections/fast-reliable-token/App.jsx';
import '../sections/fast-reliable-token/style.css';
import MediaParsingAndSmartWait from '../sections/media-parsing-and-smart-wait/App.jsx';
import '../sections/media-parsing-and-smart-wait/style.css';
import LiveWebIndex from '../sections/live-web-index/App.jsx';
import '../sections/live-web-index/style.css';
import EnhancedCoverageAndPage from '../sections/enhanced-coverage-and-page/App.jsx';
import '../sections/enhanced-coverage-and-page/style.css';
import FairAccessToWebContent from '../sections/fair-access-to-web-content/App.jsx';
import '../sections/fair-access-to-web-content/style.css';
import AiPoweredUseCases from '../sections/ai-powered-use-cases/App.jsx';
import '../sections/ai-powered-use-cases/style.css';
import FirecrawlAlexandria from '../sections/firecrawl-alexandria/App.jsx';
import '../sections/firecrawl-alexandria/style.css';
import CommunityTestimonials from '../sections/community-testimonials/App.jsx';
import '../sections/community-testimonials/style.css';
import ReadyToBuild from '../sections/ready-to-build/App.jsx';
import '../sections/ready-to-build/style.css';
import FaqIntroductionAndGeneral from '../sections/faq-introduction-and-general/App.jsx';
import '../sections/faq-introduction-and-general/style.css';
import FaqHowItWorks from '../sections/faq-how-it-works/App.jsx';
import '../sections/faq-how-it-works/style.css';
import FaqApi from '../sections/faq-api/App.jsx';
import '../sections/faq-api/style.css';
import FaqBilling from '../sections/faq-billing/App.jsx';
import '../sections/faq-billing/style.css';
import Footer from '../sections/footer/App.jsx';
import '../sections/footer/style.css';
import './FirecrawlLanding.css';

export default function FirecrawlLanding() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Firecrawl | Knowledge Infrastructure for AI Agents';
    return () => { document.title = previousTitle; };
  }, []);
  return (
    <div className="firecrawl-landing">
      <div className="announcement-and-navigation-root"><AnnouncementAndNavigation /></div>
      <div className="hero-and-scraping-root"><HeroAndScraping /></div>
      <div className="trusted-companies-root"><TrustedCompanies /></div>
      <div className="start-searching-today-root"><StartSearchingToday /></div>
      <div className="fast-reliable-token-root"><FastReliableToken /></div>
      <div className="media-parsing-and-smart-wait-root"><MediaParsingAndSmartWait /></div>
      <div className="live-web-index-root"><LiveWebIndex /></div>
      <div className="enhanced-coverage-and-page-root"><EnhancedCoverageAndPage /></div>
      <div className="fair-access-to-web-content-root"><FairAccessToWebContent /></div>
      <div className="ai-powered-use-cases-root"><AiPoweredUseCases /></div>
      <div className="firecrawl-alexandria-root"><FirecrawlAlexandria /></div>
      <div className="community-testimonials-root"><CommunityTestimonials /></div>
      <div className="ready-to-build-root"><ReadyToBuild /></div>
      <div className="faq-introduction-and-general-root"><FaqIntroductionAndGeneral /></div>
      <div className="faq-how-it-works-root"><FaqHowItWorks /></div>
      <div className="faq-api-root"><FaqApi /></div>
      <div className="faq-billing-root"><FaqBilling /></div>
      <div className="footer-root"><Footer /></div>
    </div>
  );
}
