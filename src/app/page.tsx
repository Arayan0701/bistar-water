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
import { DistributorNetwork } from "@/components/sections/DistributorNetwork";




export default function Home() {
  return (
    <div>
      <Hero />
      <CompanyIntro />
      <BrandEcosystem />
      <ProductMoment />
      <QualityStrip />
      <ScaleCounters />
      <DistributorNetwork />
      <ClientsStrip />
      <FinalCta />

    </div>
  );
}
