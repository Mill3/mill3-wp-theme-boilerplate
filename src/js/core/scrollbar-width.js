export const scrollbarWidth = () => window.innerWidth - document.body.clientWidth;

// Part of the scrollbar that 100vw still includes.
// With `scrollbar-gutter: stable` on <html>, Chrome removes the gutter from 100vw but Safari doesn't:
// this returns 0 in Chrome and the scrollbar's width in Safari, so CSS can do `100vw - var(--vw-scrollbar-width, 0px)`.
export const vwScrollbarWidth = () => {
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;top:0;left:0;width:100vw;height:0;visibility:hidden;pointer-events:none';
  document.body.appendChild(probe);

  const width = Math.max(0, probe.getBoundingClientRect().width - document.documentElement.clientWidth);
  probe.remove();

  return width;
};

export default {
  scrollbarWidth,
  vwScrollbarWidth,
}
