import Image from "next/image";

export function BrandLogo() {
  return <Image className="brand-wordmark" src="/brand/yourtour-logo.png" width={1200} height={210} alt="" sizes="150px" priority />;
}
