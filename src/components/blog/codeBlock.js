import React, { useState, useEffect } from "react";
import { PrismAsyncLight as SyntaxHighlighter } from "react-syntax-highlighter";
import { base16AteliersulphurpoolLight } from "react-syntax-highlighter/dist/esm/styles/prism";
import styled from "@emotion/styled";

const YoutubeContainer = styled("div")`
  position: relative;
  width: 100%;
  height: 315px;

  iframe {
    position: absolute;
    top: 0;
    left 0;
    width: 100%;
    height: 100%;
  }
`;

const CodeBlock = ({ lang, content }) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return content;
  }

  if (lang === "youtube") {
    // The site's Referrer-Policy (same-origin) strips the referrer YouTube
    // now requires, which makes the player show "Error 153".
    const html = content.replace(
      /<iframe(?![^>]*referrerpolicy)/gi,
      '<iframe referrerpolicy="strict-origin-when-cross-origin"'
    );
    return <YoutubeContainer dangerouslySetInnerHTML={{ __html: html }} />;
  }

  if (lang === "dangerouslysetinnerhtml" || lang === "youtube") {
    return <span dangerouslySetInnerHTML={{ __html: content }} />;
  }

  const recognizedLanguages = new Set([
    "javascript",
    "graphql",
    "python",
    "sql",
    "html",
    "css",
    "sass",
    "jsx",
    "json",
    "go",
    "typescript",
    "bash",
  ]);

  const isLanguage = recognizedLanguages.has(lang);
  const language = isLanguage ? lang : "javascript";

  const theme = base16AteliersulphurpoolLight;

  return (
    <SyntaxHighlighter
      language={language}
      style={theme}
      showLineNumbers
      // Keep the line-number column the width react-syntax-highlighter 15
      // gave it (v16 narrows it for blocks under 10 lines).
      lineNumberStyle={{ minWidth: "2.25em" }}
      wrapLongLines
      // v16 lets the theme's `white-space: pre` override wrapLongLines, so
      // re-apply pre-wrap on top of the theme's code styles.
      codeTagProps={{
        className: `language-${language}`,
        style: {
          ...theme['code[class*="language-"]'],
          ...theme[`code[class*="language-${language}"]`],
          whiteSpace: "pre-wrap",
        },
      }}
    >
      {content}
    </SyntaxHighlighter>
  );
};

export default CodeBlock;
