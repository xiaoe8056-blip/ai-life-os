/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#F6F8F8',
        card: '#FFFFFF',
        ink: '#16231F',
        muted: '#64748B',
        line: '#E7ECEA',
        brand: '#0D9488',
        brand2: '#14B8A6',
        'brand-deep': '#0F766E',
        lavender: '#E4F5F1',
        blue: '#3B82F6',
        green: '#10B981',
        pink: '#F43F5E',
        orange: '#F59E0B',
        amber: '#F59E0B',
        red: '#EF4444',
      },
      borderRadius: {
        sm: '14px',
        md: '20px',
        lg: '26px',
        xl: '32px',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Segoe UI', 'Microsoft YaHei', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(22,35,31,0.03), 0 8px 24px rgba(22,35,31,0.05)',
        float: '0 16px 40px rgba(13,148,136,0.16)',
        orb: '0 10px 30px rgba(13,148,136,0.30)',
      },
    },
  },
  plugins: [],
};
