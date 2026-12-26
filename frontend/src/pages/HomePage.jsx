import React from 'react';
import Hero from '../components/Hero';
import StatsSection from '../components/StatsSection';
import AboutSection from '../components/AboutSection';
import KenalHuluSection from '../components/KenalHuluSection';
import LocationsSection from '../components/LocationsSection';
import TimelineSection from '../components/TimelineSection';
import NewsSection from '../components/NewsSection';

export default function HomePage({
  onNavigateToMap,
  onNavigateToNews,
  onSelectLocationMap,
  onSelectArticle
}) {
  const handleScrollToTimeline = () => {
    const el = document.getElementById('timeline-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <main className="space-y-0">
      <Hero
        onNavigateToMap={onNavigateToMap}
        onScrollToTimeline={handleScrollToTimeline}
      />

      <StatsSection onNavigateToMap={onNavigateToMap} />

      <AboutSection />

      <KenalHuluSection />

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
