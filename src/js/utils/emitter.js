/**
 * Minimal event emitter, drop-in replacement for the subset of eventemitter2 we use.
 *
 * Supports: on(), once(), off(), emit(), setMaxListeners(), destroy().
 * No wildcards: event names are matched exactly ("SiteScroll.scroll" is just a string).
 * Listeners are called with the emitter as `this` and receive every emit() argument.
 *
 * In development, adding more than `maxListeners` (default 10) listeners to the same event
 * logs a warning with the event name and a stack trace, to spot missing off() calls.
 *
 * destroy() nullifies internal data so listeners (and what their closures retain) can be garbage collected.
 * Subclasses overriding destroy() must call super.destroy() (at the end, so emit() still works while cleaning up).
 * Using an emitter after destroy() is a bug: it throws in development and is ignored in production.
 *
 * Usage:
 * import Emitter from "@utils/emitter";
 * class MyComponent extends Emitter { ... }
 * const emitter = new Emitter();
 */
class Emitter {
  #listeners = new Map(); // private: can't clash with subclasses properties
  #maxListeners = 10;

  on(event, fn) {
    if( this.#isDestroyed('on', event) ) return this;

    const list = this.#listeners.get(event) ?? [];
    list.push(fn);
    this.#listeners.set(event, list);

    // warn only once per event, when limit is crossed (stripped from production build)
    if( process.env.NODE_ENV !== "production" && this.#maxListeners > 0 && list.length === this.#maxListeners + 1 ) {
      console.warn(`Emitter: ${list.length} listeners added to "${event}", possible missing off(). Use setMaxListeners() to increase limit.`);
      console.trace();
    }

    return this;
  }
  once(event, fn) {
    const wrapper = (...args) => {
      this.off(event, wrapper);
      fn.apply(this, args);
    };

    // allow off(event, fn) to remove listener before it has been called
    wrapper.fn = fn;

    return this.on(event, wrapper);
  }
  off(event, fn) {
    if( this.#isDestroyed('off', event) ) return this;

    const list = this.#listeners.get(event);
    if( !list ) return this;

    const index = list.findIndex(listener => listener === fn || listener.fn === fn);
    if( index !== -1 ) list.splice(index, 1);
    if( list.length === 0 ) this.#listeners.delete(event);

    return this;
  }
  emit(event, ...args) {
    if( this.#isDestroyed('emit', event) ) return false;

    const list = this.#listeners.get(event);
    if( !list ) return false;

    // iterate on a copy, so off() called by a listener doesn't skip the next one
    [...list].forEach(listener => listener.apply(this, args));

    return true;
  }
  setMaxListeners(n) {
    if( this.#isDestroyed('setMaxListeners', n) ) return this;

    this.#maxListeners = n;
    return this;
  }
  destroy() {
    // calling destroy() twice is harmless
    if( this.#listeners === null ) return;

    this.#listeners = null;
    this.#maxListeners = null;
  }

  // use after destroy() is a bug: throws in development, ignored in production
  #isDestroyed(method, arg) {
    if( this.#listeners !== null ) return false;
    if( process.env.NODE_ENV !== "production" ) throw new Error(`Emitter: ${this.constructor.name}.${method}("${arg}") called after destroy().`);

    return true;
  }
}

export default Emitter;
