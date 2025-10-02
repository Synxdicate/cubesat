/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // กำหนดสี 'border' ที่นี่
        border: 'hsl(var(--border))', // ตัวอย่าง: ดึงค่าจาก CSS variable
        // หรือกำหนดเป็นค่าสีโดยตรง:
        // border: '#e5e7eb', // ตัวอย่าง: สีเทาอ่อน
      },
    },
  },
  plugins: [],
};
