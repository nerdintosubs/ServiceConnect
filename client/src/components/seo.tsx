import { useEffect } from "react";

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  canonicalUrl?: string;
  ogType?: "website" | "article" | "profile" | "product";
  ogImage?: string;
  twitterCard?: "summary" | "summary_large_image";
  jsonLd?: object;
}

const defaultSEO = {
  siteName: "MeetMuse BLR",
  title: "MeetMuse BLR - Exclusive Companion Meets in Bangalore",
  description: "Connect with verified, sophisticated companions for unforgettable 1-on-1 experiences in Bangalore. Coffee dates, dinner companions, events, and more. Discreet, safe, and premium.",
  keywords: "companion bangalore, exclusive meets bangalore, verified companions, coffee date bangalore, dinner companion, event partner bangalore, premium companion service",
  siteUrl: "https://meetmuse.replit.app",
  defaultImage: "/og-image.jpg",
  twitterHandle: "@meetmuseblr",
};

export function SEO({
  title,
  description = defaultSEO.description,
  keywords = defaultSEO.keywords,
  canonicalUrl,
  ogType = "website",
  ogImage = defaultSEO.defaultImage,
  twitterCard = "summary_large_image",
  jsonLd,
}: SEOProps) {
  const fullTitle = title 
    ? `${title} | ${defaultSEO.siteName}` 
    : defaultSEO.title;

  useEffect(() => {
    document.title = fullTitle;

    const updateMeta = (name: string, content: string, isProperty = false) => {
      const attr = isProperty ? "property" : "name";
      let meta = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement;
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute(attr, name);
        document.head.appendChild(meta);
      }
      meta.content = content;
    };

    updateMeta("description", description);
    updateMeta("keywords", keywords);

    updateMeta("og:type", ogType, true);
    updateMeta("og:title", fullTitle, true);
    updateMeta("og:description", description, true);
    updateMeta("og:image", ogImage, true);
    updateMeta("og:site_name", defaultSEO.siteName, true);
    if (canonicalUrl) {
      updateMeta("og:url", canonicalUrl, true);
    }

    updateMeta("twitter:card", twitterCard);
    updateMeta("twitter:title", fullTitle);
    updateMeta("twitter:description", description);
    updateMeta("twitter:image", ogImage);
    updateMeta("twitter:site", defaultSEO.twitterHandle);

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (canonicalUrl) {
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        document.head.appendChild(canonical);
      }
      canonical.href = canonicalUrl;
    } else if (canonical) {
      canonical.remove();
    }

    if (jsonLd) {
      let script = document.querySelector('script[data-seo-jsonld]') as HTMLScriptElement;
      if (!script) {
        script = document.createElement("script");
        script.type = "application/ld+json";
        script.setAttribute("data-seo-jsonld", "true");
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(jsonLd);
    }

    return () => {
      const jsonLdScript = document.querySelector('script[data-seo-jsonld]');
      if (jsonLdScript) jsonLdScript.remove();
    };
  }, [fullTitle, description, keywords, canonicalUrl, ogType, ogImage, twitterCard, jsonLd]);

  return null;
}

export function generateOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "MeetMuse BLR",
    "description": defaultSEO.description,
    "url": defaultSEO.siteUrl,
    "image": `${defaultSEO.siteUrl}${defaultSEO.defaultImage}`,
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Bangalore",
      "addressRegion": "Karnataka",
      "addressCountry": "IN"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": "12.9716",
      "longitude": "77.5946"
    },
    "priceRange": "₹₹₹",
    "areaServed": {
      "@type": "City",
      "name": "Bangalore"
    }
  };
}

export function generateServiceJsonLd(service: {
  name: string;
  description: string;
  price: number;
  duration: number;
  category: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": service.name,
    "description": service.description,
    "offers": {
      "@type": "Offer",
      "price": service.price,
      "priceCurrency": "INR",
      "availability": "https://schema.org/InStock"
    },
    "provider": {
      "@type": "LocalBusiness",
      "name": "MeetMuse BLR"
    },
    "areaServed": {
      "@type": "City",
      "name": "Bangalore"
    },
    "serviceType": service.category
  };
}

export function generateProfileJsonLd(profile: {
  name: string;
  description?: string;
  image?: string;
  rating?: number;
  reviewCount?: number;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": profile.name,
    "description": profile.description,
    "image": profile.image,
    ...(profile.rating && {
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": profile.rating,
        "reviewCount": profile.reviewCount || 0,
        "bestRating": 5,
        "worstRating": 1
      }
    })
  };
}

export function generateBreadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": item.url
    }))
  };
}

export function generateFAQJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map((faq) => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  };
}
