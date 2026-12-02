/**
  * Convert css time to milliseconds (and remove timing suffix)
  * 
  * Example: 
  * cssTimeToMs(400ms) return 400
  * cssTimeToMs(0.4s) return 400
  * 
  * @param {*} time 
  * @returns 
  */
 export const cssTimeToMs = (time) => {
  // if time is in milliseconds, return floated value
  if( time.includes('ms') ) return parseFloat(time);

  // otherwise, time is in second
  // convert floated value to milliseconds
  return parseFloat(time) * 1000;
}


/**
 * Return converted value from number of frames to milliseconds
 * 
 * Example :
 * frameToMs(15) return 500
 * 
 * @param {number} frame 
 * @param {number} fps 
 * @returns number
 */
 export const frameToMs = (frame, fps = 30) => frame / fps * 1000;


/**
 * Read a CSS variable formatted as a time (s or ms) and return its value in milliseconds.
 * Nested var() and calc() / mod() / min() / etc. are resolved by the browser.
 *
 * Example :
 * --item-delay: calc(mod(var(--index), 4) * 100ms); with --index: 2
 * getCSSDelay(el, '--item-delay') return 200
 *
 * @param {HTMLElement} el
 * @param {String} varName - exact variable name, ie: "--item-delay"
 * @returns number - 0 when the variable is not defined
 */
export const getCSSDelay = (el, varName) => {
  // browser already substitutes nested var() in el's computed value : "calc(mod(2, 4) * 100ms)"
  const value = getComputedStyle(el).getPropertyValue(varName);

  // CSS Typed OM resolves calc() / mod() / etc. and converts to milliseconds
  // parse() throws on empty or non-numeric value, to() throws when value isn't a time
  try {
    return CSSNumericValue.parse(value).to("ms").value;
  } catch {
    return 0;
  }
};


 export default {
  cssTimeToMs,
  frameToMs,
  getCSSDelay,
 };
