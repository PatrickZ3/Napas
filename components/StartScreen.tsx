import type { Place } from "@/lib/geocoding";
import InstallHint from "./InstallHint";
import LocationPicker from "./LocationPicker";
import Logo from "./Logo";

// What three short lines say Napas does. Shown under the location picker.
const FEATURES = [
  {
    icon: "🌤️",
    title: "Air quality, right now",
    text: "An easy number and color, anywhere in the world.",
    tint: "bg-sky-soft",
  },
  {
    icon: "😷",
    title: "Which mask, if any",
    text: "Advice based on CDC, EPA and Health Canada guidance.",
    tint: "bg-mint-soft",
  },
  {
    icon: "🍁",
    title: "Official AQHI in Canada",
    text: "From Environment Canada's monitoring stations.",
    tint: "bg-sky-soft",
  },
];

// The first screen: logo, what Napas does, and the location picker.
export default function StartScreen({ onSelect }: { onSelect: (place: Place) => void }) {
  return (
    <div className="flex w-full flex-col items-center">
      {/* Header band in the logo's mint-to-sky gradient */}
      <div className="flex w-full flex-col items-center gap-3 bg-linear-160 from-mint to-primary px-6 pt-12 pb-16 text-center text-white">
        <Logo size={72} className="rounded-[22%] shadow-lg ring-1 ring-white/35" />
        <h1 className="text-4xl leading-none font-semibold tracking-tight">Napas</h1>
        <p className="opacity-90">breathe easy</p>
        <p className="max-w-[30ch] opacity-95">
          See the air quality where you are, and whether you need a mask.
        </p>
      </div>

      <div className="flex w-full max-w-sm flex-col gap-6 px-4">
        {/* The picker card overlaps the bottom of the header band */}
        <div className="-mt-8 rounded-2xl border border-border bg-surface p-4 shadow-lg shadow-foreground/5">
          <LocationPicker onSelect={onSelect} />
        </div>

        <ul className="flex flex-col gap-3 px-2 text-left text-sm">
          {FEATURES.map((feature) => (
            <li key={feature.title} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${feature.tint}`}
              >
                {feature.icon}
              </span>
              <span>
                <span className="block font-semibold">{feature.title}</span>
                <span className="text-muted">{feature.text}</span>
              </span>
            </li>
          ))}
        </ul>

        <InstallHint />
      </div>
    </div>
  );
}
