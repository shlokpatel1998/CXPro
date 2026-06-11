import templatesData from "@/fixtures/data/templates.json";
import TemplateDetailPage from "./PageClient";

export function generateStaticParams() {
  return templatesData.map((tmpl) => ({ id: tmpl.id }));
}

export default function Page() {
  return <TemplateDetailPage />;
}
