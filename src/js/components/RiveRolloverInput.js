import RiveAnimation from "@components/RiveAnimation";
import { on, off } from "@utils/listener";

const DEFAULT_OPTIONS = {
  propertyName: 'Hover',
};

class RiveRolloverInput {
  constructor(ref, target, options = {}) {
    if( !ref ) throw new Error(`RiveRolloverInput: ${ref} is not defined`);
    if( !(ref instanceof RiveAnimation) ) throw new Error(`RiveRolloverInput: ${ref} is not an instance of @components/RiveAnimation`);
    if( !target ) throw new Error(`RiveRolloverInput: ${target} is not defined`);

    this.ref = ref;
    this.target = target;

    this._options = { ...DEFAULT_OPTIONS, ...options };
    this._hover = false;
    this._loaded = false;
    this._viewModel = null;
    this._property = null;
    
    this._onAnimationLoad = this._onAnimationLoad.bind(this);
    this._onRollover = this._onRollover.bind(this);
    this._onRollout = this._onRollout.bind(this);
  }

  destroy() {
    this.stop();

    this.ref = null;
    this.target = null;

    this._options = null;
    this._hover = null;
    this._loaded = null;
    this._viewModel = null;
    this._property = null;

    this._onAnimationLoad = null;
    this._onRollover = null;
    this._onRollout = null;
  }

  start() {
    // stop immediatly if RiveAnimation reference or target doesn't exist
    if( !this.ref || !this.target ) return;

    this.ref.on('load', this._onAnimationLoad);

    on(this.target, 'mouseenter', this._onRollover);
    on(this.target, 'mouseleave', this._onRollout);

    if( this.ref.loaded ) this._onAnimationLoad();
  }
  stop() {
    // stop immediatly if RiveAnimation reference or target doesn't exist
    if( !this.ref || !this.target ) return;

    this.ref.off('load', this._onAnimationLoad);

    off(this.target, 'mouseenter', this._onRollover);
    off(this.target, 'mouseleave', this._onRollout);
  }

  _onAnimationLoad() {
    // stop immediatly if RiveAnimation reference or target doesn't exist
    if( !this.ref || !this.target ) return;

    // update loaded status
    this._loaded = true;

    // get auto-binded viewModel instance
    this._viewModel = this.ref.instance.viewModelInstance;

    // if no viewModel is found, stop everything immediately
    if( !this._viewModel ) {
      this.stop();
      return;
    }

    // search for property
    this._property = this._viewModel.boolean(this._options.propertyName);

    // if property can't be found, stop everything immediately
    if( !this._property ) {
      this.stop();
      return;
    }

    // if currently hovering, set input to true
    if( this._hover ) this._property.value = true;
  }
  _onRollover() {
    this._hover = true;
    if( this._property ) this._property.value = true;
  }
  _onRollout() {
    this._hover = false;
    if( this._property ) this._property.value = false;
  }
}

export default RiveRolloverInput;
