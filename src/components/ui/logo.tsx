export function Logo({ className = "w-8 h-8" }: { className?: string }) {
    return (
        <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
            <defs>
                <linearGradient id="logoGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#059669" /> {/* emerald-600 */}
                    <stop offset="1" stopColor="#14b8a6" /> {/* teal-500 */}
                </linearGradient>
                <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="4" stdDeviation="4" floodOpacity="0.25" />
                </filter>
            </defs>
            <rect width="40" height="40" rx="12" fill="url(#logoGrad)" filter="url(#shadow)" />

            {/* The white P shape */}
            <path d="M15 11H23.5C27.0899 11 30 13.9101 30 17.5C30 21.0899 27.0899 24 23.5 24H19V28C19 29.1046 18.1046 30 17 30C15.8954 30 15 29.1046 15 28V11Z" fill="#ffffff" />

            {/* The inner hole */}
            <path d="M19 15V20H23.5C24.8807 20 26 18.8807 26 17.5C26 16.1193 24.8807 15 23.5 15H19Z" fill="url(#logoGrad)" />
        </svg>
    );
}
