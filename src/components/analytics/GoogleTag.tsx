import Script from "next/script";
import { GA4_ID, GOOGLE_ADS_ID } from "@/lib/gtag";
import { TRACKED_HOSTS_REGEX } from "./tracked-hosts";

/**
 * Google tag (gtag.js) for GA4 + Google Ads, loaded after hydration.
 * Only on the live domain and never on /admin, so local tests and previews
 * don't pollute the data. GA4 "enhanced measurement" records client-side
 * page changes from browser history, so no manual page_view is sent.
 */
export default function GoogleTag() {
  return (
    <Script id="google-tag" strategy="afterInteractive">
      {`(function(){
if(!${TRACKED_HOSTS_REGEX}.test(location.hostname)||location.pathname.startsWith("/admin"))return;
var s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id=${GA4_ID}";document.head.appendChild(s);
window.dataLayer=window.dataLayer||[];
window.gtag=function(){dataLayer.push(arguments);};
gtag("js",new Date());
gtag("config","${GA4_ID}");
gtag("config","${GOOGLE_ADS_ID}");
})();`}
    </Script>
  );
}
