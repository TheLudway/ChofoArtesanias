import { AboutSection } from "../components/AboutSection";
import { InstagramCatalogStrip } from "../components/InstagramCatalogStrip";
import type { AppConfig } from "../domain/types";

interface AboutPageProps {
  config: AppConfig;
}

export function AboutPage({ config }: AboutPageProps) {
  return (
    <>
      <AboutSection />
      <InstagramCatalogStrip
        instagramHandle={config.instagramHandle}
        catalogPdfUrl={config.catalogPdfUrl}
      />
    </>
  );
}
