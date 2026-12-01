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
    facebook: "https://www.facebook.com/WrightsPickNmixXXL",
    instagram: "https://www.instagram.com/wrights.pick.n.mix.xxl",
    tiktok: "http://tiktok.com/@wrights.pick.n.mix.xxl",
    lemon8: "https://s.lemon8-app.com/s/GgbphcUwfy",
    blog: "https://wrightspicknmixxxl.blogspot.com/",
    blogStory: null,
  },
  vip: {
    on: true,
    signupUrl: null,
    image: "./images/photos/wss-vip-yearly-1600.jpg",
  },
  termsUrl: "./terms.html",
  termsPdf: "./terms.pdf",
  bags: {
    on: false,
    items: [],
  },
};
