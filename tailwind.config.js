/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    safelist: [
        'bg-blue-50',
        'bg-blue-500',
        'bg-blue-600',
        'bg-gray-100',
        'text-white',
        'text-blue-700',
        'text-gray-800',
        'shadow-lg',
        'shadow-xl',
        'shadow-md',
        'drop-shadow-sm',
        'rounded-lg',
        'rounded-xl',
        'text-2xl',
        'text-4xl',
        'my-6',
        'my-8',
        'p-8',
        'py-3',
        'py-4',
        'gap-4',
        'gap-6',
        'border-gray-200',
        'border-gray-300',
        'border-blue-600',
        'font-bold',
        'border',
        'border-2',
        'ease-in-out',
    ],
    theme: {
        extend: {
            rotate: {
                'y-180': 'rotateY(180deg)',
            },
            gridTemplateColumns: {
                'auto-fill-120': 'repeat(auto-fill, minmax(120px, 1fr))',
            },
        },
    },
    plugins: [],
};
