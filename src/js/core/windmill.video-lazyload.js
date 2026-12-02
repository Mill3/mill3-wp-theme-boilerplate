/**
* @core/windmill.video-lazyload
* <br><br>
* ## Windmill Video Lazyloading.
*
* - Remove [loading=lazy] on videos that are in viewport during page startup.
*
* @module windmill
* @preferred
*/

import { getHTML, $, $$, rect } from "@utils/dom";
import { mobile } from "@utils/mobile";
import Viewport from "@utils/viewport";

const TARGET_ATTRIBUTE = "data-lazyload-target";
const SELECTOR = "video[loading=lazy]:not([data-lazyload-ignore])";

export class WindmillVideoLazyload {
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

  _onInit(data) {
    // get query selector target
    const container = data.next.container || data.current.container;
    const scrollY = data.next.scrollY || 0;
    const vw = getHTML().clientWidth; // Viewport.width without scrollbar

    // query videos and filter the one who are in viewport
    const videos = [ ...$$(SELECTOR, container) ].filter(video => {
      const target = (video.hasAttribute(TARGET_ATTRIBUTE) ? $(video.getAttribute(TARGET_ATTRIBUTE), container) : video) || video;
      const offset = this._getOffset(video);
      const offsetTop = offset ? offset[0] : 0;
      const offsetBottom = offset && offset.length > 1 ? offset[1] : 0;
      const { top, bottom, left, right } = rect(target);

      return top - scrollY + offsetTop < Viewport.height && bottom - scrollY - offsetBottom > 0 && left < vw && right > 0;
    });

    if( !videos || videos.length < 1 ) return;

    // output debug informations
    if( this._windmill.debug ) console.log(`force load ${videos.length} lazyloading videos`);

    // remove loading attribute of all videos who are visible in viewport
    // they will be loaded during Windmill's next step
    videos.forEach(video => {
      video.removeAttribute('autoplay');
      
      // if preload attribute doesn't exist, set to preload=metadata
      if( !video.hasAttribute('preload') ) video.setAttribute('preload', 'metadata');

      video.removeAttribute('loading');
    });
  }


  _getOffset(video) {
    // if video doesn't have [data-lazyload-offset] attribute, return null
    if( !video.hasAttribute('data-lazyload-offset') ) return null;
  
    // get value from [data-lazyload-offset] attribute or [data-lazyload-offset-native] and split into array
    const offset = (mobile && video.hasAttribute('data-lazyload-offset-native') ? video.dataset.lazyloadOffsetNative : video.dataset.lazyloadOffset ).split(',');
  
    // if offset is empty after splitting, return null
    if( !offset ) return null;
  
    // loop through each values in offset to transform into readable values
    offset.forEach((value, index) => {
      // if offset is not a string, continue to next value
      if( typeof value != 'string' ) return;
  
      // if value is in percentage, convert to pixels from vh
      if( value.includes('%') ) offset[index] = parseInt( (value.replace('%', '') * Viewport.height) / 100 );
      // otherwise, parse as integer
      else offset[index] = parseInt(value);
    });
    
    return offset;
  }
}

export default WindmillVideoLazyload;
