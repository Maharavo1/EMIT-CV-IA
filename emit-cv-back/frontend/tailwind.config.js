/** Palette EMIT : encre marine, lagon, lagon clair, citron (scores), piment (alertes). */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        encre: { DEFAULT: '#0F2D3A', 700: '#1E4756', 500: '#3D5F6E' },
        lagon: { DEFAULT: '#12877A', 700: '#0D6B61', 100: '#D6EFEB', 50: '#EAF6F4' },
        brume: '#EEF4F3',
        citron: { DEFAULT: '#F2C14E', 100: '#FBEFC9' },
        piment: { DEFAULT: '#C8382D', 100: '#F8DDDA' },
        trait: '#D5E2E0',
      },
      fontFamily: {
        titre: ['"Bricolage Grotesque"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        texte: ['"Public Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
