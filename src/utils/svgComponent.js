import React from "react";

// Root <svg> attributes whose React prop name differs from the SVG name.
const ATTR_TO_PROP = {
  class: "className",
  "xmlns:xlink": "xmlnsXlink",
  "xml:space": "xmlSpace",
  "fill-rule": "fillRule",
  "clip-rule": "clipRule",
};

// Turns the raw text of an .svg file (imported via webpack's asset/source,
// see gatsby-node.js) into a React component that renders the same <svg>,
// accepting props (className, style, event handlers, ...) on the root element.
export default function svgComponent(source, displayName) {
  const match = source.match(/<svg\b([^>]*)>([\s\S]*)<\/svg>/);
  if (!match) throw new Error(`Invalid SVG source for ${displayName}`);
  const [, rawAttrs, inner] = match;

  const attrs = {};
  for (const [, name, value] of rawAttrs.matchAll(/([\w:-]+)="([^"]*)"/g)) {
    attrs[ATTR_TO_PROP[name] || name] = value;
  }

  const SvgComponent = React.forwardRef((props, ref) =>
    React.createElement("svg", {
      ...attrs,
      ...props,
      ref,
      dangerouslySetInnerHTML: { __html: inner },
    })
  );
  SvgComponent.displayName = displayName;
  return SvgComponent;
}
