import React, { useRef } from 'react';
import { useReveal } from '../components/profile/profileNav';
import Hero from '../components/Hero';
import StatsSection from '../components/StatsSection';
import AboutSection from '../components/AboutSection';
import LocationsSection from '../components/LocationsSection';
import TimelineSection from '../components/TimelineSection';
import NewsSection from '../components/NewsSection';

export default function HomePage({
  onNavigateToMap,
  onNavigateToNews,
  onSelectLocationMap,
  onSelectArticle
}) {
  const rootRef = useRef(null);
  useReveal(rootRef, true, 'home');

  const handleScrollToTimeline = () => {
    const el = document.getElementById('timeline-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <main ref={rootRef} className="gp-motion">
      <Hero
        onNavigateToMap={onNavigateToMap}
        onScrollToTimeline={handleScrollToTimeline}
      />

      <StatsSection onNavigateToMap={onNavigateToMap} />

      <AboutSection />

      <LocationsSection
        onSelectLocationMap={onSelectLocationMap}
      />

      <TimelineSection onNavigateToNews={onNavigateToNews} />

      <NewsSection
        onNavigateToNews={() => onNavigateToNews()}
        onSelectArticle={onSelectArticle}
      />
    </main>
  );
}
