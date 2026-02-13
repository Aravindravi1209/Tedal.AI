export default {
    content: ["./index.html", "./src/**/*.{ts,tsx}"],
    theme: {
        extend: {
            colors: {
                "desi-bg": "#0f1720",
                "desi-panel": "#1c2638",
                "neon-pink": "#ff3f9a",
                "electric-blue": "#2eb5ff",
                "bright-yellow": "#ffd948",
                "mint": "#7fffd4"
            },
            fontFamily: {
                display: ["Space Grotesk", "sans-serif"],
                body: ["IBM Plex Sans", "sans-serif"]
            },
            boxShadow: {
                glow: "0 0 0 1px rgba(46,181,255,0.35), 0 12px 36px rgba(255,63,154,0.2)"
            }
        }
    },
    plugins: []
};
