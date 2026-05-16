import HeroSection from "../components/HeroSection";
import StatsBar from "../components/StatsBar";
import FeaturesSection from "../components/FeaturesSection";
import RankingSection from "../components/RankingSection";
import NewsSection from "../components/NewsSection";

export default function HomePage() {
  return (
    <div data-testid="home-page">
      <HeroSection />
      <StatsBar />
      <FeaturesSection />
      <RankingSection />
      <NewsSection />
    </div>
  );
}
