import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'San Francisco', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'sans-serif'],
      },
      fontSize: {
        'h1': ['22px', { lineHeight: '1.3', fontWeight: '600', letterSpacing: '-0.01em' }],
        'h2': ['18px', { lineHeight: '1.4', fontWeight: '600', letterSpacing: '-0.005em' }],
        'h3': ['16px', { lineHeight: '1.5', fontWeight: '600' }],
        'body': ['14px', { lineHeight: '1.6', fontWeight: '400' }],
        'body-lg': ['16px', { lineHeight: '1.6', fontWeight: '400' }],
      },
      spacing: {
        'unit': 'var(--spacing-unit)', /* 8px */
        '1x': 'calc(var(--spacing-unit) * 1)', /* 8px */
        '2x': 'calc(var(--spacing-unit) * 2)', /* 16px */
        '3x': 'calc(var(--spacing-unit) * 3)', /* 24px */
        '4x': 'calc(var(--spacing-unit) * 4)', /* 32px */
        '5x': 'calc(var(--spacing-unit) * 5)', /* 40px */
        '6x': 'calc(var(--spacing-unit) * 6)', /* 48px */
      },
      colors: {
        /* Visual Spec Design Tokens - Slate + Indigo */
        'dark-slate': 'hsl(var(--color-dark-slate))',
        'medium-slate': 'hsl(var(--color-medium-slate))',
        'light-slate': 'hsl(var(--color-light-slate))',
        'indigo-600': 'hsl(var(--color-indigo-600))',
        'indigo-700': 'hsl(var(--color-indigo-700))',
        'success-color': 'hsl(var(--color-success))',
        'warning-color': 'hsl(var(--color-warning))',
        'danger-color': 'hsl(var(--color-danger))',
        'tone-direct': 'hsl(var(--color-tone-direct))',
        'tone-diplomatic': 'hsl(var(--color-tone-diplomatic))',
        'tone-data-led': 'hsl(var(--color-tone-data-led))',

        /* Shadcn compatibility - all colors use HSL */
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          hover: "hsl(var(--primary-hover))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
        success: "hsl(var(--success))",
        warning: "hsl(var(--warning))",
      },
      boxShadow: {
        'soft': 'var(--shadow-soft)',
        'soft-md': 'var(--shadow-soft-md)',
        'soft-lg': 'var(--shadow-soft-lg)',
        'soft-xl': 'var(--shadow-soft-xl)',
      },
      borderRadius: {
        lg: "var(--radius)", /* 16px */
        md: "var(--radius-sm)", /* 8px */
        sm: "calc(var(--radius-sm) / 2)", /* 4px */
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
