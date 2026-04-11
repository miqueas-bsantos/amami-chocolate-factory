export const brandPalette = {
  berry: "#d0425c",
  berryDark: "#aa2f46",
  berryLight: "#e38b9c",
  teal: "#2e99a9",
  tealDark: "#247985",
  tealLight: "#7bc7d0",
  cacao: "#492d1f",
  cacaoSoft: "#72594c",
  cream: "#fbf3eb",
  creamStrong: "#fffaf6",
  creamWarm: "#f3e3d4",
  line: "rgba(73, 45, 31, 0.14)",
  lineStrong: "rgba(73, 45, 31, 0.22)",
  panel: "rgba(255, 250, 246, 0.86)",
  panelSoft: "rgba(255, 247, 241, 0.78)",
  shadow: "0 24px 80px rgba(73, 45, 31, 0.12)",
};

export const brandGradients = {
  artisan: "linear-gradient(135deg, #492d1f 0%, #d0425c 62%, #2e99a9 100%)",
  artisanHover: "linear-gradient(135deg, #3f261b 0%, #c23d56 60%, #287f8d 100%)",
  panel: "linear-gradient(145deg, rgba(255, 250, 246, 0.97) 0%, rgba(247, 237, 226, 0.94) 100%)",
  warmBackground:
    "radial-gradient(circle at 4% -10%, rgba(208, 66, 92, 0.22), transparent 38%), radial-gradient(circle at 96% -12%, rgba(46, 153, 169, 0.2), transparent 36%), linear-gradient(180deg, #fff7f1 0%, #f6ebe0 100%)",
  menuSurface:
    "linear-gradient(160deg, rgba(255, 250, 246, 0.98) 0%, rgba(248, 239, 229, 0.96) 100%)",
};

export function buildArtisanAccent(accentFrom, accentTo) {
  return [
    "linear-gradient(145deg, rgba(73, 45, 31, 0.2), rgba(208, 66, 92, 0.12) 52%, rgba(46, 153, 169, 0.16) 100%)",
    `linear-gradient(135deg, ${accentFrom}, ${accentTo})`,
  ].join(", ");
}
