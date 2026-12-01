/** @type {import('tailwindcss').Config} */
// K9 Design – every colour is sampled from Sarah's own branding:
// the business card (black ground, lime nested-diamond border, glowing lime paw disc)
// and the paw logo on her Facebook page.
module.exports = {
  content: ['./index.html', './thanks.html', './404.html', './assets/js/**/*.js'],
  theme: {
    extend: {
      colors: {
        // ink – the business card's black ground, pulled slightly toward its green. All text.
        ink: { DEFAULT: '#1c1f14', soft: '#464c38', faint: '#6b7158' },
        // surface – pale lime-tinted grounds (never pure white)
        surface: { DEFAULT: '#f2f5e8', paper: '#fbfcf5', deep: '#e4ead3' },
        // highlight – the lime of the card's diamond border and paw disc. Motif, pinked highlight, disc.
        highlight: { DEFAULT: '#c4dc50', soft: '#dcebaa', deep: '#9cb834' },
        // glow – the bright centre of the paw disc. Used only inside the disc and the paw stamp.
        glow: '#eef07a',
        // action – the card's lime taken down to a deep leaf green so white text reads (8:1). Call, quote, links only.
        action: { DEFAULT: '#3d5a16', hover: '#2e4510', press: '#243709' },
        // support – the sage greys behind the card in the banner photo (#879967, #a6b897). Lines, rings, captions.
        support: { DEFAULT: '#879967', light: '#c9d3b8', dark: '#55613f' },
        // paw – the dark olive of the paw cut-out on the logo
        paw: '#2e3a17',
      },
      fontFamily: {
        // Caprasimo: chunky, soft, slightly retro serif – the nearest open-licence match to the
        // heavy "K9 Design" lettering printed on Sarah's card.
        display: ['Caprasimo', 'Georgia', 'serif'],
        sans: ['"Onest Variable"', 'system-ui', 'sans-serif'],
        // Kalam: hand-written notes (drag hint, sign-off), echoing the "xx" warmth of her posts.
        hand: ['Kalam', 'cursive'],
      },
      maxWidth: { page: '84rem' },
      transitionTimingFunction: {
        out: 'cubic-bezier(.22,1,.36,1)',
        snip: 'cubic-bezier(.65,0,.35,1)',
      },
    },
  },
  plugins: [],
};
