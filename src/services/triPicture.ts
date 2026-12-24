import { read, write } from "./store";

export const manualRatios = {
  "ratio-4-3": { label: "4:3", width: 1440, height: 1080 },
  "ratio-16-9": { label: "16:9", width: 1920, height: 1080 },
  "ratio-185": { label: "1,85:1", width: 1920, height: 1038 },
  "ratio-235": { label: "2,35:1", width: 1920, height: 816 },
  "ratio-240": { label: "2,40:1", width: 1920, height: 800 },
} as const;
export type RatioKey = keyof typeof manualRatios;
export function isRatio(value: string): value is RatioKey {
  return Object.prototype.hasOwnProperty.call(manualRatios, value);
}
export const isTri = () => typeof document !== "undefined" && document.documentElement.hasAttribute("data-tri-home");
let webPlayer = typeof window !== "undefined" && read("tri.html5") === "yes";
export const webEngineEnabled = () => isTri() && webPlayer;
export function selectWebEngine(value: boolean) {
  webPlayer = value;
  write("tri.html5", value ? "yes" : "no");
}
