import { Hero } from "@/components/home/Hero";
import {
  BrandEcosystem,
  ClientsStrip,
  CompanyIntro,
  FinalCta,
  ProductMoment,
  QualityStrip,
} from "@/components/home/HomeSections";
import { ScaleCounters } from "@/components/home/ScaleCounters";

export default function Home() {
  return (
    <div>
      <Hero />
      <CompanyIntro />
      <BrandEcosystem />
      <ProductMoment />
      <QualityStrip />
      <ScaleCounters />
      <ClientsStrip />
      <FinalCta />
    </div>
  );
}
