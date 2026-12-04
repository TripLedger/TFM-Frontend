/**
 * "Appear whole" image loading, shared by AppImage / AppNextImage.
 *
 * Every app image carries `data-app-img` and is hidden by CSS until it gets
 * `data-loaded` (globals.css). IMAGE_REVEAL_SCRIPT runs in <head> before any
 * markup, so server-rendered images are revealed the moment they finish
 * downloading + decoding — without waiting for React to hydrate (seconds on
 * 3G). Sources already revealed are remembered so re-mounts show instantly.
 */

declare global {
  interface Window {
    __tabrImgReady?: Set<string>;
  }
}

function readySet(): Set<string> | null {
  if (typeof window === "undefined") return null;
  return (window.__tabrImgReady ??= new Set());
}

export function isImageReady(src: string | undefined | null): boolean {
  return Boolean(src && readySet()?.has(src));
}

/** Decode then reveal one <img>. Mirrors the inline script for client-side src changes. */
export function revealImage(img: HTMLImageElement): void {
  if (img.hasAttribute("data-loaded")) return;
  const done = () => {
    readySet()?.add(img.getAttribute("src") ?? "");
    if (img.currentSrc) readySet()?.add(img.currentSrc);
    img.setAttribute("data-loaded", "");
  };
  if (typeof img.decode === "function") img.decode().then(done, done);
  else done();
}

/** Inline, dependency-free version of revealImage for the document <head>. */
export const IMAGE_REVEAL_SCRIPT = `(function(){var R=window.__tabrImgReady=window.__tabrImgReady||new Set();function done(i){R.add(i.getAttribute('src')||'');if(i.currentSrc)R.add(i.currentSrc);i.setAttribute('data-loaded','')}function on(e,fail){var i=e.target;if(!i||i.tagName!=='IMG'||!i.hasAttribute('data-app-img')||i.hasAttribute('data-loaded'))return;if(fail||!i.decode){done(i);return}i.decode().then(function(){done(i)},function(){done(i)})}document.addEventListener('load',function(e){on(e,false)},true);document.addEventListener('error',function(e){on(e,true)},true)})();`;
