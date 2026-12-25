import { site } from "@/data/site";
import type { FairEvent, NewsArticle } from "@/data/types";

/**
 * Organization and WebSite Schema.org JSON-LD for site-wide SEO
 */
export function SiteJsonLd() {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Šumadija sajam",
    "legalName": "Šumadija sajam d.o.o. Kragujevac",
    "url": "https://sumadijasajam.rs",
    "logo": "https://sumadijasajam.rs/favicon.ico",
    "description": "Centralno mesto susreta privrede, kulture i edukacije u Kragujevcu i centralnoj Srbiji.",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Save Kovačevića bb",
      "addressLocality": "Kragujevac",
      "postalCode": "34000",
      "addressCountry": "RS"
    },
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": site.phone,
      "contactType": "customer service",
      "email": site.email,
      "availableLanguage": ["Serbian", "English"]
    },
    "sameAs": [
      site.social.facebook,
      site.social.instagram,
      site.social.youtube
    ]
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Šumadija sajam",
    "url": "https://sumadijasajam.rs",
    "inLanguage": "sr-Latn",
    "publisher": {
      "@type": "Organization",
      "name": "Šumadija sajam"
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
    </>
  );
}

/**
 * Event Schema.org JSON-LD for individual event pages
 */
export function EventJsonLd({ event }: { event: FairEvent }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Event",
    "name": event.title,
    "description": event.excerpt || event.title,
    "startDate": event.startDate,
    "endDate": event.endDate,
    "eventStatus": event.status === "otkazan" 
      ? "https://schema.org/EventCancelled" 
      : "https://schema.org/EventScheduled",
    "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
    "location": {
      "@type": "Place",
      "name": `Šumadija sajam - ${event.hall || "Glavna Hala"}`,
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Save Kovačevića bb",
        "addressLocality": "Kragujevac",
        "postalCode": "34000",
        "addressCountry": "RS"
      }
    },
    "organizer": {
      "@type": "Organization",
      "name": event.organizer || "Šumadija sajam d.o.o.",
      "url": "https://sumadijasajam.rs"
    },
    "image": event.image || undefined
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

/**
 * News Article Schema.org JSON-LD for news pages
 */
export function NewsJsonLd({ article }: { article: NewsArticle }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "headline": article.title,
    "description": article.excerpt || article.title,
    "datePublished": article.publishedAt,
    "dateModified": article.publishedAt,
    "author": {
      "@type": "Organization",
      "name": "Šumadija sajam Info Služba",
      "url": "https://sumadijasajam.rs"
    },
    "publisher": {
      "@type": "Organization",
      "name": "Šumadija sajam",
      "logo": {
        "@type": "ImageObject",
        "url": "https://sumadijasajam.rs/favicon.ico"
      }
    },
    "image": article.image || undefined
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
