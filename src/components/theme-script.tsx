/**
 * Applies the visitor's saved dark/light choice to <html> BEFORE the
 * first paint, so a light-mode visitor never sees a dark flash.
 * Dark is the default when nothing has been chosen.
 */
const script = `(function(){try{var t=localStorage.getItem("m-art-theme");if(t==="light"||t==="dark"){document.documentElement.setAttribute("data-theme",t)}}catch(e){}})()`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
