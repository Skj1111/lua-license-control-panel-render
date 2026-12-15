import { useEffect, useState } from "react";
import { Sparkles, X } from "lucide-react";

type PresetId = "A" | "B" | "C" | "D";

type Preset = {
  id: PresetId;
  name: string;
  detail: string;
  card: number;
  panel: number;
  blur: number;
};

/**
 * Presets carried over from the NEXA menu transparency preview.
 * `card` and `panel` are the alpha values for --card-a / --panel-a and
 * `blur` is the backdrop blur in pixels.
 */
const PRESETS: Preset[] = [
  { id: "A", name: "cards 0% / panel 30%", detail: "cyan border + text only", card: 0, panel: 0.3, blur: 0 },
  { id: "B", name: "sab transparent", detail: "fully see-through", card: 0, panel: 0, blur: 0 },
  { id: "C", name: "glass (blur)", detail: "frosted, 8px blur", card: 0.18, panel: 0.38, blur: 8 },
  { id: "D", name: "purana solid", detail: "solid fill", card: 0.7, panel: 0.85, blur: 0 },
];

const STORAGE_KEY = "license-x:button-fx";
const DEFAULT_PRESET: PresetId = "A";

function applyPreset(preset: Preset) {
  const root = document.documentElement.style;
  root.setProperty("--card-a", String(preset.card));
  root.setProperty("--panel-a", String(preset.panel));
  root.setProperty("--blur", `${preset.blur}px`);
}

export default function ButtonEffectControl() {
  const [active, setActive] = useState<PresetId>(DEFAULT_PRESET);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY) as PresetId | null;
    const initial = PRESETS.find(preset => preset.id === stored) ?? PRESETS[0];
    setActive(initial.id);
    applyPreset(initial);
  }, []);

  const select = (preset: Preset) => {
    setActive(preset.id);
    applyPreset(preset);
    window.localStorage.setItem(STORAGE_KEY, preset.id);
  };

  const current = PRESETS.find(preset => preset.id === active) ?? PRESETS[0];

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2 print:hidden">
      {open && (
        <div className="hud-panel w-[268px] p-4" role="dialog" aria-label="Button effect presets">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow">BUTTON FX</p>
              <p className="mt-2 font-display text-lg tracking-[.14em] text-cyan-100">TRANSPARENCY</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="text-slate-500 transition-colors hover:text-cyan-100"
              aria-label="Close button effect presets"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 space-y-2">
            {PRESETS.map(preset => {
              const isActive = preset.id === active;
              return (
                <button
                  key={preset.id}
                  onClick={() => select(preset)}
                  aria-pressed={isActive}
                  className={
                    "flex w-full items-center gap-3 rounded-md border px-3 py-2 text-left transition-colors " +
                    (isActive
                      ? "border-cyan-300/60 bg-cyan-300/10 text-cyan-50"
                      : "border-cyan-200/15 text-slate-400 hover:border-cyan-200/35 hover:text-cyan-100")
                  }
                >
                  <span
                    className={
                      "grid h-6 w-6 shrink-0 place-items-center rounded border font-display text-xs font-bold " +
                      (isActive ? "border-cyan-300/70 text-cyan-100" : "border-slate-600 text-slate-400")
                    }
                  >
                    {preset.id}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[11px] uppercase tracking-[.12em]">{preset.name}</span>
                    <span className="block truncate text-[10px] text-slate-500">{preset.detail}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-3 border-t border-cyan-200/10 pt-3 text-[10px] leading-4 text-slate-500">
            Active: {current.id} — card {Math.round(current.card * 100)}% · panel{" "}
            {Math.round(current.panel * 100)}% · blur {current.blur}px
          </p>
        </div>
      )}

      <button
        onClick={() => setOpen(value => !value)}
        aria-expanded={open}
        aria-label="Toggle button effect presets"
        className="cyber-outline flex h-11 items-center gap-2 rounded-lg px-3"
      >
        <Sparkles className="h-4 w-4" />
        <span className="text-[11px] tracking-[.14em]">{active}</span>
      </button>
    </div>
  );
}
