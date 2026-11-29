import React from "react";
import typographyStyles from "./src/config/typography";

const GTAG_ORIGIN = "https://www.googletagmanager.com";
const GA_TRACKING_ID = process.env.GA_TRACKING_ID;
const gtagConfig = {
  anonymize_ip: false,
  cookie_expires: 0,
  // page views are sent from gatsby-browser.js onRouteUpdate instead
  send_page_view: false,
};

// Google Analytics (gtag.js), skipped for visitors with Do Not Track enabled.
const gtagSnippet = `
  if (!(navigator.doNotTrack == "1" || window.doNotTrack == "1")) {
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${GA_TRACKING_ID}', ${JSON.stringify(gtagConfig)});
  }
`;

export const onRenderBody = ({
  setHtmlAttributes,
  setHeadComponents,
  setPostBodyComponents,
}) => {
  setHtmlAttributes({ lang: "en" });

  const head = [
    <style
      key="TypographyStyle"
      id="typography.js"
      dangerouslySetInnerHTML={{ __html: typographyStyles }}
    />,
  ];

  if (process.env.NODE_ENV === "production") {
    head.push(
      <link rel="preconnect" key="preconnect-google-gtag" href={GTAG_ORIGIN} />,
      <link
        rel="dns-prefetch"
        key="dns-prefetch-google-gtag"
        href={GTAG_ORIGIN}
      />
    );
    setPostBodyComponents([
      <script
        key="google-gtag"
        async
        src={`${GTAG_ORIGIN}/gtag/js?id=${GA_TRACKING_ID}`}
      />,
      <script
        key="google-gtag-config"
        dangerouslySetInnerHTML={{ __html: gtagSnippet }}
      />,
    ]);
  }

  // sitemap files are written by onPostBuild in gatsby-node.js
  head.push(
    <link
      key="sitemap"
      rel="sitemap"
      type="application/xml"
      href="/sitemap-index.xml"
    />
  );

  setHeadComponents(head);
};

// Keep the base typography/reset styles first in <head> so they never override
// component styles.
export const onPreRenderHTML = ({ getHeadComponents, replaceHeadComponents }) => {
  const headComponents = getHeadComponents();
  headComponents.sort((x, y) => {
    if (x && x.key === "TypographyStyle") return -1;
    if (y && y.key === "TypographyStyle") return 1;
    return 0;
  });
  replaceHeadComponents(headComponents);
};
