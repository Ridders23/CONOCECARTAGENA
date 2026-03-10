import HeaderClient from "@/components/layout/header-client";
import { getSiteSettings } from "@/lib/site-data";

export default async function Header() {
  const settings = await getSiteSettings();

  return <HeaderClient siteName={settings.name} logoMain={settings.logoMain} />;
}
