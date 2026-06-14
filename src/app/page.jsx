import Link from "next/link";
import Header from "@/components/frontend/Header";
import ProductBox from "@/components/frontend/ProductBox";
import JsonLd from "@/components/seo/JsonLd";
import styles from "./page.module.css";
import { LARAVEL_BASE_URL } from "@/lib/config";
import { generateHomeMetadata, getHomePageData } from "@/lib/home-data";
import {
  buildBreadcrumbSchema,
  buildItemListSchema,
} from "@/lib/schema";

import FooterContentExcerpt from "@/components/frontend/FooterContentExcerpt";

// Home page data is cached via getHomePageData (revalidate: 600, tags: ["home"]).
// No route-level dynamic or revalidate override needed.

export async function generateMetadata() {
  return generateHomeMetadata();
}

const HERO_LEFT = { width: 654, height: 580 };
const HERO_RIGHT_TOP = { width: 800, height: 290 };
const HERO_SMALL = { width: 400, height: 290 };

/**
 * Plain <img> hero tile.
 *
 * We deliberately avoid next/image here:
 *   - next/image silently drops any remote URL whose host isn't listed
 *     in next.config.js images.remotePatterns. The project ships no
 *     next.config.js, which is exactly why the API banners weren't
 *     showing.
 *   - next/image also maintains its own on-disk optimized-image cache
 *     that conflicts with the "always fresh from API" goal.
 *
 * Native <img> with explicit width/height (CLS-safe), fetchpriority on
 * the LCP element, and lazy loading on the rest gives the same Core
 * Web Vitals benefits without the brittleness.
 */
function HeroImage({ item, dimensions, priority = false, sizes }) {
  if (!item?.image) return null;

  const img = (
    <img
      src={item.image}
      alt={item.alt || ""}
      width={dimensions.width}
      height={dimensions.height}
      sizes={sizes}
      className={styles.fitImage}
      // eslint-disable-next-line react/no-unknown-property
      fetchPriority={priority ? "high" : "auto"}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      style={{  width: "100%", height: "100%", objectFit: "fill", objectPosition: "center" }}
    />
  );

  if (item.link) {
    return (
      <a
        href={item.link}
        className={styles.galleryLink}
        aria-label={item.alt || undefined}
      >
        {img}
      </a>
    );
  }

  return img;
}

export default async function Page() {
  const home = await getHomePageData();

  const breadcrumbLd = buildBreadcrumbSchema([{ name: "Home", url: "/" }]);

  const itemListLds = home.sections
    .map((section) =>
      buildItemListSchema({
        name: section.name,
        products: section.products,
        pathname: "/",
      })
    )
    .filter(Boolean);

  return (
    <>
      {/*
        Preload the LCP hero image. The browser discovers this in <head>
        immediately, so it starts downloading the image in parallel with
        the JS bundle — cutting the LCP waterfall by one round-trip.
        We use imagesrcset / imagesizes to match the responsive <img>
        below so the browser preloads exactly the variant it will use.
      */}
      {home.galleries[0]?.image ? (
        <link
          rel="preload"
          as="image"
          href={home.galleries[0].image}
          // eslint-disable-next-line react/no-unknown-property
          fetchPriority="high"
        />
      ) : null}

      <Header site={home.site} baseUrl={LARAVEL_BASE_URL} />

      <main className={styles.pageRoot}>
        <section className={styles.hero} aria-label="Featured banners">
          <div className={styles.container}>
            <div className={styles.heroGrid}>
              <div className={styles.heroLeft}>
                <HeroImage
                  item={home.galleries[0]}
                  dimensions={HERO_LEFT}
                  priority
                  sizes="(max-width: 991px) 100vw, 50vw"
                />
              </div>

              <div className={styles.heroRight}>
                <div className={styles.heroRightTop}>
                  <HeroImage
                    item={home.galleries[1]}
                    dimensions={HERO_RIGHT_TOP}
                    sizes="(max-width: 991px) 100vw, 50vw"
                  />
                </div>

                <div className={styles.heroRightBottom}>
                  <div className={styles.heroSmall}>
                    <HeroImage
                      item={home.galleries[2]}
                      dimensions={HERO_SMALL}
                      sizes="(max-width: 991px) 50vw, 25vw"
                    />
                  </div>
                  <div className={styles.heroSmall}>
                    <HeroImage
                      item={home.galleries[3]}
                      dimensions={HERO_SMALL}
                      sizes="(max-width: 991px) 50vw, 25vw"
                    />
                  </div>
                </div>
              </div>
            </div>

            {home.categories.length > 0 ? (
              <nav className={styles.categoryRow} aria-label="Shop by category">
                {home.categories.map((category, index) => (
                  <Link
                    key={`${category.title || "category"}-${index}`}
                    href={category.link}
                    className={styles.categoryCard}
                  >
                    {category.icon ? (
                      <img
                        src={category.icon}
                        alt={category.title || "Category"}
                        width={52}
                        height={52}
                        loading="lazy"
                        decoding="async"
                        className={styles.categoryIcon}
                      />
                    ) : null}
                    <span className={styles.categoryName}>{category.title}</span>
                  </Link>
                ))}
              </nav>
            ) : null}
          </div>
        </section>

        {home.sections.map((section, sectionIndex) => (
          <section
            className={styles.section}
            key={section.id || `section-${sectionIndex}`}
          >
            <div className={styles.container}>
              <div className={styles.sectionHeader}>
                <h2>{section.name}</h2>
                {section.short_description ? (
                  <p>{section.short_description}</p>
                ) : null}
              </div>

              <div className={styles.productGrid}>
                {section.products.map((product, productIndex) => (
                  <ProductBox
                    key={product.id || `${sectionIndex}-${productIndex}`}
                    product={product}
                    baseUrl={LARAVEL_BASE_URL}
                    listName={section.name}
                    listIndex={productIndex + 1}
                  />
                ))}
              </div>
            </div>
          </section>
        ))}

        {/* {home.footer_content ? (
          <section className={styles.footerTop}>
            <div className={styles.container}>
              <div
                className={styles.footerContent}
                dangerouslySetInnerHTML={{
                  __html: home.footer_content
                    .replace(/<strong/g, "<h1")
                    .replace(/<\/strong>/g, "</h1>"),
                }}
              />
            </div>
          </section>
        ) : null} */}


          {home.footer_content ? (
            <FooterContentExcerpt html={home.footer_content} />
          ) : null}


      </main>

      <JsonLd id="ld-breadcrumb" data={breadcrumbLd} />
      <JsonLd id="ld-itemlist" data={itemListLds} />
    </>
  );
}
