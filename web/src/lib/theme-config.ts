/** Shared between the server layout (inline boot script) and the client switch. */

export const THEMES = ["campus", "bern"] as const;
export type Theme = (typeof THEMES)[number];
export const DEFAULT_THEME: Theme = "campus";
export const THEME_STORAGE_KEY = "hn:theme:v1";

export const THEME_LABEL: Record<Theme, { short: string; long: string }> = {
  campus: { short: "Campus", long: "Design gibb × WKS" },
  bern: { short: "Bern", long: "Design aus dem HackingNight-Logo" },
};

export const isTheme = (v: unknown): v is Theme => THEMES.includes(v as Theme);

/**
 * Runs before first paint: applies the stored theme (or ?theme=… from the URL)
 * so the page never flashes in the wrong design.
 */
export const themeBootScript = `(function(){try{var k=${JSON.stringify(
  THEME_STORAGE_KEY,
)},v=${JSON.stringify(THEMES)},q=new URLSearchParams(location.search).get("theme"),t;if(v.indexOf(q)>-1){t=q;localStorage.setItem(k,JSON.stringify(q))}else{t=JSON.parse(localStorage.getItem(k))}if(v.indexOf(t)>-1)document.documentElement.setAttribute("data-theme",t)}catch(e){}})();`;
