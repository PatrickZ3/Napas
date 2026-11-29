// Always shown at the bottom: where the data comes from (required by the data
// licences) and the health disclaimer.
export default function Footer() {
  return (
    <footer className="mx-auto flex max-w-sm flex-col gap-1 border-t border-border p-6 text-center text-xs text-muted">
      <p>
        Estimated data ·{" "}
        <a href="https://open-meteo.com" className="underline">Open-Meteo</a> (
        <a href="https://atmosphere.copernicus.eu" className="underline">CAMS</a>) · Location data:{" "}
        <a href="https://www.geonames.org" className="underline">GeoNames</a>
      </p>
      <p>
        General information, not medical advice. If you have heart or lung conditions or are
        pregnant, talk to your doctor before using a respirator.
      </p>
    </footer>
  );
}
