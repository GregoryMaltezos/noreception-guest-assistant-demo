"use client";

import Script from "next/script";

export default function GoogleAnalytics() {
    const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

    if (!GA_ID || process.env.NODE_ENV !== "production") return null;

    return (
        <>
            <Script
                src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
                strategy="afterInteractive"
            />

            <Script id="google-analytics" strategy="afterInteractive">
                {`
                    window.dataLayer = window.dataLayer || [];

                    function gtag(){dataLayer.push(arguments);}

                    window.gtag = gtag;

                    gtag('js', new Date());

                    gtag('config', '${GA_ID}', {
                        send_page_view: false
                    });
                `}
            </Script>
        </>
    );
}
