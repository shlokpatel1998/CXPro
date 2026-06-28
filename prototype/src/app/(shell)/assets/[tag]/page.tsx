import assetsData from "@/fixtures/data/assets.json";
import AssetDetailPage from "./PageClient";

export function generateStaticParams() {
  return assetsData.map((asset) => ({ tag: asset.tag }));
}

export default function Page() {
  return <AssetDetailPage />;
}
