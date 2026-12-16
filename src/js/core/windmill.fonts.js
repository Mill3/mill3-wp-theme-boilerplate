/**
* @core/windmill.fonts
* <br><br>
* ## Windmill Fonts Loading Assurance.
*
* - Make sure fonts are loaded before anything else is done.
*
* @module windmill
* @preferred
*/

export class WindmillFonts {  

  constructor() {
    this._windmill = null;
  }

  /**
   * Plugin installation.
   */
  install(windmill) {
    this._windmill = windmill;

    windmill.on('init', this._onInit, this);
    windmill.on('added', this._onInit, this);
  }

  _onInit() {
    return document.fonts?.ready;
  }
}

export default WindmillFonts;
