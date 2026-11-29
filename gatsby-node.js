const fs = require("fs");
const path = require("path");

exports.createPages = async ({ graphql, actions, reporter }) => {
  const { createPage } = actions;
  const posts = await graphql(
    `
      query {
        allContentfulBlogPost {
          nodes {
            featuredImage {
              description
              file {
                url
              }
            }
            slug
            title
            contentful_id
          }
        }
      }
    `
  );

  if (posts.errors) {
    reporter.panicOnBuild("Error while running GraphQL query.");
    return;
  }

  posts.data.allContentfulBlogPost.nodes.forEach(({ slug }) => {
    createPage({
      path: slug,
      component: path.resolve("src/templates/blog.js"),
      context: {
        slug,
        posts: posts.data.allContentfulBlogPost.nodes,
      },
    });
  });
};

// Resolve bare imports like "components/layout" from src/.
exports.onCreateWebpackConfig = ({ actions, getConfig, rules }) => {
  // Import .svg files as raw text (rendered by src/utils/svgComponent.js)
  // instead of through Gatsby's default image/url rule.
  const imagesTest = rules.images().test.toString();
  const config = getConfig();
  config.module.rules = config.module.rules.map((rule) =>
    rule.test && rule.test.toString() === imagesTest
      ? { ...rule, exclude: /\.svg$/ }
      : rule
  );
  config.module.rules.push({ test: /\.svg$/, type: "asset/source" });
  // Resolve bare imports like "components/layout" from src/.
  config.resolve.modules = [
    ...(config.resolve.modules || []),
    path.resolve(__dirname, "src"),
    "node_modules",
  ];
  actions.replaceWebpackConfig(config);
};

const escapeXml = (str) =>
  str.replace(/[&<>"']/g, (c) => `&${{ "&": "amp", "<": "lt", ">": "gt", '"': "quot", "'": "apos" }[c]};`);

// Write sitemap-index.xml + sitemap-0.xml listing every blog post.
exports.onPostBuild = async ({ graphql, store, reporter }) => {
  const { data, errors } = await graphql(`
    {
      site {
        siteMetadata {
          siteUrl
        }
      }
      allContentfulBlogPost {
        nodes {
          slug
          updatedAt
        }
      }
    }
  `);
  if (errors) {
    reporter.panicOnBuild("Error while querying data for the sitemap.");
    return;
  }
  const { siteUrl } = data.site.siteMetadata;
  const publicDir = path.join(store.getState().program.directory, "public");
  const xmlHeader = `<?xml version="1.0" encoding="UTF-8"?>`;

  const urls = data.allContentfulBlogPost.nodes
    .map(
      ({ slug, updatedAt }) =>
        `<url><loc>${escapeXml(`${siteUrl}${slug}`)}</loc>` +
        (updatedAt ? `<lastmod>${new Date(updatedAt).toISOString()}</lastmod>` : "") +
        `</url>`
    )
    .join("");

  fs.writeFileSync(
    path.join(publicDir, "sitemap-0.xml"),
    `${xmlHeader}<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">${urls}</urlset>`
  );
  fs.writeFileSync(
    path.join(publicDir, "sitemap-index.xml"),
    `${xmlHeader}<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${escapeXml(`${siteUrl}/sitemap-0.xml`)}</loc></sitemap></sitemapindex>`
  );
};

// Workaround for a gatsby-source-contentful (>= 8.9) bug with downloadLocal:
// on cached builds the plugin no longer touches the image File nodes it
// downloaded, which belong to gatsby-source-filesystem, so Gatsby deletes
// them as stale and every asset's `localFile` resolves to null. Touch them
// here so cached builds and `gatsby develop` restarts keep the images.
exports.sourceNodes = ({ actions, getNodesByType, getNode }) => {
  for (const asset of getNodesByType("ContentfulAsset")) {
    const fileId = asset.fields && asset.fields.localFile;
    const file = fileId && getNode(fileId);
    if (file) actions.touchNode(file);
  }
};
