export const STYLE_KEY = "icestream:style";

/** Runs before first paint so a saved "classic" choice never flashes the default look. */
export const STYLE_BOOT_SCRIPT = `try{if(localStorage.getItem(${JSON.stringify(STYLE_KEY)})==="classic")document.documentElement.dataset.season="christmas"}catch(e){}`;
