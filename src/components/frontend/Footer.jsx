import Link from "next/link";
import styles from "./Footerpage.module.css";
import { apiUrl } from "@/lib/config";
import { sanitizeHtml } from "@/lib/sanitize";

const INTERNAL_DOMAINS = new Set(["ponnobd.com", "www.ponnobd.com"]);

async function getFooterData() {
  try {
    const res = await fetch(apiUrl("/footer"), {
      headers: {
        Accept: "application/json",
      },
      next: { revalidate: 3600, tags: ["footer"] },
    });

    if (!res.ok) return null;

    const json = await res.json();

    return json?.success && json?.data ? json.data : null;
  } catch (error) {
    console.error("[Footer] Failed to load footer data", error);
    return null;
  }
}

function isAbsoluteHttpUrl(url = "") {
  return /^https?:\/\//i.test(String(url));
}

function normalizeFooterLink(link = "") {
  if (!link) return "#";

  const value = String(link).trim();

  if (
    value.startsWith("#") ||
    value.startsWith("mailto:") ||
    value.startsWith("tel:")
  ) {
    return value;
  }

  if (isAbsoluteHttpUrl(value)) {
    try {
      const parsed = new URL(value);
      const hostname = parsed.hostname.replace(/^www\./, "");

      if (INTERNAL_DOMAINS.has(hostname)) {
        const internalPath = `${parsed.pathname}${parsed.search}${parsed.hash}`;
        return internalPath || "/";
      }

      return value;
    } catch {
      return value;
    }
  }

  return value.startsWith("/") ? value : `/${value}`;
}

function isInternalRoute(href = "") {
  return href.startsWith("/");
}

function normalizePhoneForTel(phone = "") {
  return String(phone).replace(/[^\d+]/g, "");
}

function FooterLink({ href, children }) {
  const normalizedHref = normalizeFooterLink(href);

  if (isInternalRoute(normalizedHref)) {
    return (
      <Link href={normalizedHref} className={styles.footerLink}>
        {children}
      </Link>
    );
  }

  return (
    <a
      href={normalizedHref}
      className={styles.footerLink}
      target={isAbsoluteHttpUrl(normalizedHref) ? "_blank" : undefined}
      rel={isAbsoluteHttpUrl(normalizedHref) ? "noopener noreferrer" : undefined}
    >
      {children}
    </a>
  );
}

function IconFacebook(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.51 1.49-3.9 3.77-3.9 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.45 2.91h-2.33V22c4.78-.79 8.44-4.94 8.44-9.94z" />
    </svg>
  );
}

function IconYouTube(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.12C19.6 3.5 12 3.5 12 3.5s-7.6 0-9.4.58A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.12c1.8.58 9.4.58 9.4.58s7.6 0 9.4-.58a3 3 0 0 0 2.1-2.12A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.57V8.43L15.82 12 9.6 15.57z" />
    </svg>
  );
}

function IconInstagram(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function IconLinkedIn(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zm1.78 13.02H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45C23.21 24 24 23.23 24 22.28V1.72C24 .77 23.21 0 22.22 0z" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="13"
      height="13"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1C10.61 21 3 13.39 3 4c0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.24.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
    </svg>
  );
}

export default async function Footer() {
  const data = await getFooterData();

  if (!data) return null;

  const meta = data.meta ?? {};
  const widgetOne = Array.isArray(data.widget_one) ? data.widget_one : [];
  const widgetTwo = Array.isArray(data.widget_two) ? data.widget_two : [];
  const showrooms = Array.isArray(data.showrooms) ? data.showrooms : [];
  const socialLinks = data.social_links ?? {};

  const socials = [
    {
      href: socialLinks.facebook,
      label: "Facebook",
      Icon: IconFacebook,
      className: styles.facebook,
    },
    {
      href: socialLinks.youtube,
      label: "YouTube",
      Icon: IconYouTube,
      className: styles.youtube,
    },
    {
      href: socialLinks.instagram,
      label: "Instagram",
      Icon: IconInstagram,
      className: styles.instagram,
    },
    {
      href: socialLinks.linkedin,
      label: "LinkedIn",
      Icon: IconLinkedIn,
      className: styles.linkedin,
    },
  ].filter((item) => item.href);

  return (
    <footer className={styles.footer} role="contentinfo">
      <div className={styles.container}>
        <div className={styles.brandArea}>
          <Link href="/" className={styles.logoLink} aria-label="Ponnobd Home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/frontend/assets/logo.webp"
              alt={meta.app_name || "Ponnobd"}
              className={styles.logo}
              loading="lazy"
              decoding="async"
            />
          </Link>

          <p className={styles.tagline}>
            Official Pentanik Brand Showroom — Bangladesh
          </p>

          {socials.length > 0 ? (
            <ul className={styles.socialList} aria-label="Social links">
              {socials.map(({ href, label, Icon, className }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${styles.socialPill} ${className}`}
                    aria-label={label}
                  >
                    <Icon />
                    <span>{label}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className={styles.divider} />

        <div className={styles.columns}>
          <section className={styles.col}>
            <h4>{meta.widget_title_one || "Know Us"}</h4>
            <ul className={styles.linkList}>
              {widgetOne.map((item, index) => (
                <li key={`${item?.title || "widget-one"}-${index}`}>
                  <FooterLink href={item?.link}>{item?.title}</FooterLink>
                </li>
              ))}
            </ul>
          </section>

          <section className={styles.col}>
            <h4>{meta.widget_title_two || "Customer Service"}</h4>
            <ul className={styles.linkList}>
              {widgetTwo.map((item, index) => (
                <li key={`${item?.title || "widget-two"}-${index}`}>
                  <FooterLink href={item?.link}>{item?.title}</FooterLink>
                </li>
              ))}
            </ul>
          </section>

          {showrooms.map((showroom, index) => (
            <section
              className={`${styles.col} ${styles.addressCol}`}
              key={`${showroom?.title || "showroom"}-${index}`}
            >
            <div className={styles.addressBody}>
              <h4>{showroom?.title}</h4>

              {showroom?.description ? (
                <p className={styles.address}>{showroom.description}</p>
              ) : null}
            </div>
              <div className={styles.phoneList}>
                {showroom?.phone_one ? (
                  <a
                    href={`tel:${normalizePhoneForTel(showroom.phone_one)}`}
                    className={styles.phone}
                  >
                    <PhoneIcon />
                    <span>{showroom.phone_one}</span>
                  </a>
                ) : null}

                {showroom?.phone_two ? (
                  <a
                    href={`tel:${normalizePhoneForTel(showroom.phone_two)}`}
                    className={styles.phone}
                  >
                    <PhoneIcon />
                    <span>{showroom.phone_two}</span>
                  </a>
                ) : null}
              </div>
            </section>
          ))}
        </div>
      </div>

      {meta.copyright_text ? (
        <div
          className={styles.copyright}
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(meta.copyright_text) }}
        />
      ) : null}
    </footer>
  );
}