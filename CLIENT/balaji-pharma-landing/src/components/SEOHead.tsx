import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { SITE, absoluteUrl } from '../config/site';

interface SEOHeadProps {
    title: string;
    description: string;
    keywords?: string;
    /** Path to use as canonical when it differs from the current URL (e.g. duplicate brand slugs). */
    canonicalPath?: string;
    schema?: string; // JSON-LD string
    noindex?: boolean;
    /**
     * BreadcrumbList trail after "Home". Default: Home > this page, named from the title's first part.
     * The home page and noindex pages get none.
     */
    breadcrumbs?: { name: string; path: string }[];
}

// Canonical is always the www host from site.config.json + a path, never a hand-typed URL.
const normalisePath = (path: string) => (path.length > 1 ? path.replace(/\/+$/, '') : '/');

const SEOHead: React.FC<SEOHeadProps> = ({ title, description, keywords, canonicalPath, schema, noindex, breadcrumbs }) => {
    const { pathname } = useLocation();
    const path = normalisePath(canonicalPath ?? pathname);
    const canonical = absoluteUrl(path);
    const trail = path === '/' || noindex ? [] : breadcrumbs ?? [{ name: title.split(/ [|-] /)[0].trim(), path }];
    const breadcrumbSchema = trail.length
        ? JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [{ name: 'Home', path: '/' }, ...trail].map((c, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: c.name,
                item: absoluteUrl(c.path),
            })),
        })
        : '';
    const ogImage = absoluteUrl('/assets/LOGO.png');

    return (
        <Helmet>
            <title>{title}</title>
            <meta name="description" content={description} />
            {keywords && <meta name="keywords" content={keywords} />}
            <link rel="canonical" href={canonical} />
            {noindex && <meta name="robots" content="noindex" />}

            {/* Open Graph / Facebook */}
            <meta property="og:type" content="website" />
            <meta property="og:site_name" content={SITE.name} />
            <meta property="og:url" content={canonical} />
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />
            <meta property="og:image" content={ogImage} />

            {/* Twitter */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={title} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image" content={ogImage} />

            {breadcrumbSchema && <script type="application/ld+json">{breadcrumbSchema}</script>}

            {/* JSON-LD Schema */}
            {schema && (
                <script type="application/ld+json">
                    {schema}
                </script>
            )}
        </Helmet>
    );
};

export default SEOHead;
