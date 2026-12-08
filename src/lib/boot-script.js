import { motionConfig } from "@/config/motion";

/**
 * Inline script that runs before first paint (see app/layout.jsx).
 *  • "js-anim" hides hero elements until their entrance animation runs.
 *  • "intro-active" shows the cinematic intro on direct visits to "/".
 *  • A failsafe timer reveals everything if scripts never take control,
 *    so no visitor can be trapped behind the intro.
 * Visitors who prefer reduced motion get the page immediately.
 */
export function getBootScript() {
  const { enabled, failsafe } = motionConfig.intro;
  return `(function(){try{var d=document.documentElement;d.classList.add('js');if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('reduced-motion');return;}d.classList.add('js-anim');var p=location.pathname;if(${enabled ? "true" : "false"}&&(p==='/'||p==='')&&!location.hash){d.classList.add('intro-active');if('scrollRestoration' in history){window.__introScrollRestoration=history.scrollRestoration;history.scrollRestoration='manual';}}window.__introFailsafe=setTimeout(function(){d.classList.remove('intro-active','js-anim');d.classList.add('intro-done');},${failsafe});}catch(e){}})();`;
}
