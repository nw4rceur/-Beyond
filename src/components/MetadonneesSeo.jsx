import React from 'react';
import { Helmet } from 'react-helmet-async';

import { useLangue } from '../providers/LangueProvider';
import { profile } from '../data/contenu-site';

const SITE_URL = 'https://beyond31.online';
const DEFAULT_IMAGE = '/images/huriel-headshot.jpg';

function adresseLangue(path, langue) {
  return `${SITE_URL}${path}${langue === 'fr' ? '' : `?lang=${langue}`}`;
}

export default function Seo({
  title,
  description,
  path = '/',
  type = 'website',
  image = DEFAULT_IMAGE,
  schemas = [],
  noIndex = false,
}) {
  const { langue, t, locale } = useLangue();
  const canonical = adresseLangue(path, langue);
  const fullTitle = title ? `${title} — ${t.meta.siteName}` : `${t.meta.siteName} — ${t.meta.role}`;
  const desc = description || t.meta.descriptionDefaut;
  const socialImage = !image || image.startsWith('data:')
    ? `${SITE_URL}${DEFAULT_IMAGE}`
    : image.startsWith('http')
      ? image
      : `${SITE_URL}${image}`;
  const schemaList = Array.isArray(schemas) ? schemas : [schemas].filter(Boolean);

  return (
    <Helmet defer={false}>
      <html lang={langue} />
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <meta name="author" content={profile.name} />
      <meta name="robots" content={noIndex ? 'noindex,nofollow' : 'index,follow,max-image-preview:large'} />
      <link rel="canonical" href={canonical} />
      <link rel="alternate" hrefLang="fr" href={adresseLangue(path, 'fr')} />
      <link rel="alternate" hrefLang="en" href={adresseLangue(path, 'en')} />
      <link rel="alternate" hrefLang="hi" href={adresseLangue(path, 'hi')} />
      <link rel="alternate" hrefLang="x-default" href={adresseLangue(path, 'fr')} />

      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={canonical} />
      <meta property="og:site_name" content={t.meta.siteName} />
      <meta property="og:locale" content={locale} />
      <meta property="og:image" content={socialImage} />
      <meta property="og:image:alt" content={title ? `${title} — ${t.meta.siteName}` : t.meta.siteName} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
      <meta name="twitter:image" content={socialImage} />

      {schemaList.map((schema, index) => (
        <script key={index} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
}
