import deviationsData from "@/fixtures/data/deviations.json";
import DeviationDetailPage from "./PageClient";

export function generateStaticParams() {
  return deviationsData.map((dev) => ({ id: dev.id }));
}

export default function Page() {
  return <DeviationDetailPage />;
}
