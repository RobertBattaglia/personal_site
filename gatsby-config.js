const constants = require("./src/constants.js");

const domain = "robertbattaglia.com";
const siteUrl = `https://${domain}`;

module.exports = {
  trailingSlash: "ignore",
  siteMetadata: {
    title: "Robert Battaglia | Software Engineer",
    description: "Robert Battaglia's Personal Website",
    author: "Robert Battaglia",
    image: `${siteUrl}/ogimage.jpeg`,
    siteUrl,
    twitterUsername: "@r0bertoB",
  },
  plugins: [
    {
      resolve: "gatsby-plugin-sharp",
      options: {
        defaults: {
          formats: ["auto", "webp"],
          placeholder: "none",
          quality: 100,
          breakpoints: constants.breakpoints,
          backgroundColor: "transparent",
        },
      },
    },
    "gatsby-plugin-image",
    "gatsby-transformer-sharp",
    "gatsby-plugin-emotion",
    {
      resolve: "gatsby-source-contentful",
      options: {
        spaceId: "3fe7xd8j9mna",
        accessToken: process.env.CONTENTFUL_KEY,
        downloadLocal: true,
      },
    },
  ],
};
