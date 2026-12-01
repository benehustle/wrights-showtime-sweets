// One place for facts that can change. Anything null or false is not rendered.
// Canonicals, og:url and the sitemap stay on the GitHub Pages URL until DNS for
// SITE.domain points at the site. Then switch those three together.

export const SITE = {
  brand: "Wright's Pick 'n' Mix XXL",
  legal: "Wright's Showtime Sweets",
  abn: "92 992 901 759",
  phone: {
    display: "0448 143 329",
    tel: "+61448143329",
    hours: "9am to 5pm QLD time, 7 days",
  },
  email: "wrights.showtime.sweets@gmail.com",
  domain: "https://wrightspick-n-mix-xxlattraction.com.au/",
  pages: "https://ehustle-dev.github.io/wrights-showtime-sweets/",
  varieties: 44,
  spreadMetres: 6,
  socials: {
    facebook: null,
    instagram: null,
    tiktok: null,
    lemon8: null,
    blog: null,
    blogStory: null,
  },
  vip: {
    on: true,
    signupUrl: null,
    image: "./images/photos/wss-vip-2027.jpg",
  },
  bags: {
    on: false,
    items: [],
  },
};
