import { $$ } from '@utils/dom';
import { on, off } from '@utils/listener';
import Throttle from '@utils/throttle';

class Accordions {
  constructor(el, emitter) {
    this.el = el;
    this.emitter = emitter;
    this.accordions = [ ...$$('details', this.el) ];

    this._throttle = null;

    this._onAccordionToggle = this._onAccordionToggle.bind(this);
    this._onAccordionTransitionEnd = this._onAccordionTransitionEnd.bind(this);
    this._onThrottle = this._onThrottle.bind(this);
  }

  init() {
    this._throttle = Throttle({ cb: this._onThrottle, delay: 150, onlyAtEnd: true });
    this._bindEvents();
  }
  destroy() {
    this._unbindEvents();

    if( this._throttle ) this._throttle.dispose();

    this.el = null;
    this.emitter = null;
    this.accordions = null;

    this._throttle = null;

    this._onAccordionToggle = null;
    this._onAccordionTransitionEnd = null;
    this._onThrottle = null;
  }

  _bindEvents() {
    if( this.accordions ) {
      on(this.accordions, 'toggle', this._onAccordionToggle);
      on(this.accordions, 'transitionend', this._onAccordionTransitionEnd);
    }
  }
  _unbindEvents() {
    if( this.accordions ) {
      off(this.accordions, 'toggle', this._onAccordionToggle);
      off(this.accordions, 'transitionend', this._onAccordionTransitionEnd);
    }
  }

  _onAccordionToggle() {
    this.emitter.emit('SiteScroll.update');
  }
  _onAccordionTransitionEnd() {
    this._throttle.init();
  }
  _onThrottle() {
    this.emitter.emit('SiteScroll.update');
  }
}

export default Accordions;
