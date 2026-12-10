import type { ProductCategory } from '@/types';

function escapeXml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function toDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

export function createBrandLogoSvg(brandName: string, accentColor: string): string {
  const safeName = escapeXml(brandName);
  const fontSize = brandName.length > 14 ? 22 : 26;

  return toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 80" width="280" height="80">
      <rect width="280" height="80" rx="16" fill="#FAF8F5"/>
      <rect x="6" y="6" width="268" height="68" rx="12" fill="none" stroke="${accentColor}" stroke-opacity="0.35" stroke-width="1.5"/>
      <text x="140" y="48" text-anchor="middle" font-family="Georgia, serif" font-size="${fontSize}" font-weight="600" letter-spacing="1.2" fill="#2C2A29">${safeName}</text>
    </svg>
  `);
}

export function createBrandShowroomSvg(
  brandName: string,
  tagline: string,
  accentColor: string,
): string {
  const safeName = escapeXml(brandName);
  const safeTagline = escapeXml(tagline);

  return toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 340" width="600" height="340">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FAF8F5"/>
          <stop offset="55%" stop-color="#EFE7DC"/>
          <stop offset="100%" stop-color="${accentColor}" stop-opacity="0.22"/>
        </linearGradient>
      </defs>
      <rect width="600" height="340" fill="url(#bg)"/>
      <path d="M90 340 V120 A210 210 0 0 1 510 120 V340 Z" fill="#FFFFFF" fill-opacity="0.55"/>
      <rect x="120" y="255" width="360" height="10" rx="5" fill="#DFD5C9"/>
      <rect x="200" y="158" width="54" height="96" rx="12" fill="${accentColor}" fill-opacity="0.28" stroke="${accentColor}" stroke-opacity="0.5"/>
      <rect x="215" y="138" width="24" height="20" rx="4" fill="#B69B66"/>
      <rect x="278" y="132" width="64" height="122" rx="18" fill="${accentColor}" fill-opacity="0.45" stroke="${accentColor}" stroke-opacity="0.7"/>
      <rect x="295" y="110" width="30" height="22" rx="6" fill="#2C2A29" fill-opacity="0.8"/>
      <circle cx="384" cy="208" r="46" fill="#EAE2D9" stroke="${accentColor}" stroke-opacity="0.55"/>
      <text x="300" y="66" text-anchor="middle" font-family="Georgia, serif" font-size="30" font-weight="600" fill="#2C2A29">${safeName}</text>
      <text x="300" y="92" text-anchor="middle" font-family="sans-serif" font-size="14" letter-spacing="1.4" fill="#2C2A29" fill-opacity="0.7">${safeTagline}</text>
    </svg>
  `);
}

function getCategorySilhouette(category: ProductCategory, fill: string): string {
  switch (category) {
    case 'perfumeria':
      return `
        <rect x="150" y="88" width="60" height="26" rx="6" fill="#B69B66"/>
        <rect x="165" y="114" width="30" height="16" fill="#DFD5C9"/>
        <rect x="116" y="130" width="128" height="168" rx="32" fill="${fill}" fill-opacity="0.28" stroke="${fill}" stroke-width="2"/>
        <rect x="142" y="176" width="76" height="58" rx="8" fill="#FFFFFF" fill-opacity="0.88"/>
      `;
    case 'maquillaje':
      return `
        <rect x="154" y="92" width="52" height="58" rx="18" fill="${fill}" fill-opacity="0.85"/>
        <rect x="146" y="144" width="68" height="150" rx="10" fill="#2C2A29" fill-opacity="0.86"/>
        <rect x="146" y="144" width="68" height="22" fill="#B69B66"/>
      `;
    case 'skincare':
      return `
        <rect x="136" y="96" width="88" height="24" rx="10" fill="#FFFFFF" stroke="#DFD5C9" stroke-width="2"/>
        <rect x="122" y="120" width="116" height="174" rx="22" fill="${fill}" fill-opacity="0.22" stroke="${fill}" stroke-width="2"/>
        <circle cx="180" cy="202" r="34" fill="#FFFFFF" fill-opacity="0.85"/>
      `;
    case 'cuerpo':
      return `
        <rect x="162" y="82" width="36" height="24" rx="6" fill="#2C2A29" fill-opacity="0.75"/>
        <path d="M126 112 H234 L220 294 H140 Z" fill="${fill}" fill-opacity="0.3" stroke="${fill}" stroke-width="2"/>
        <rect x="148" y="168" width="64" height="52" rx="10" fill="#FFFFFF" fill-opacity="0.86"/>
      `;
    case 'regalos':
    default:
      return `
        <rect x="108" y="142" width="144" height="150" rx="16" fill="${fill}" fill-opacity="0.26" stroke="${fill}" stroke-width="2"/>
        <rect x="98" y="122" width="164" height="32" rx="10" fill="${fill}" fill-opacity="0.45"/>
        <rect x="171" y="122" width="18" height="170" fill="#B69B66"/>
        <path d="M180 122 C154 90 126 102 150 122 M180 122 C206 90 234 102 210 122" fill="none" stroke="#B69B66" stroke-width="6" stroke-linecap="round"/>
      `;
  }
}

export function createProductArtworkSvg(params: {
  brandName: string;
  productName: string;
  category: ProductCategory;
  accentColor: string;
  variantLabel?: string;
}): string {
  const safeBrand = escapeXml(params.brandName.toUpperCase());
  const shortTitle =
    params.productName.length > 26
      ? `${params.productName.slice(0, 25)}…`
      : params.productName;
  const safeTitle = escapeXml(shortTitle);
  const safeVariant = params.variantLabel ? escapeXml(params.variantLabel) : '';

  return toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 420" width="360" height="420">
      <defs>
        <linearGradient id="pbg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="100%" stop-color="#F3ECE3"/>
        </linearGradient>
      </defs>
      <rect width="360" height="420" fill="url(#pbg)"/>
      <circle cx="180" cy="195" r="120" fill="${params.accentColor}" fill-opacity="0.09"/>
      <ellipse cx="180" cy="306" rx="92" ry="12" fill="#2C2A29" fill-opacity="0.08"/>
      ${getCategorySilhouette(params.category, params.accentColor)}
      <text x="180" y="44" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="600" letter-spacing="2" fill="#B69B66">${safeBrand}</text>
      <text x="180" y="356" text-anchor="middle" font-family="Georgia, serif" font-size="18" fill="#2C2A29">${safeTitle}</text>
      ${
        safeVariant
          ? `<text x="180" y="382" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#2C2A29" fill-opacity="0.65">${safeVariant}</text>`
          : ''
      }
    </svg>
  `);
}
