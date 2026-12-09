<?php

/**
 * This file is part of Mill3WP boilerplate theme.
 * 2023 (c) Mill3 Studio
 *
 * @version 0.0.1
 *
 * @since 0.0.1
 */

namespace Mill3WP\Models;

use Timber;

class Mill3Image extends Timber\Image {


    public function alt(): string {

        // if Polylang isn't installed, return Timber\Image value
        if( !function_exists('pll_the_languages') ) return parent::alt();

        $currentLanguage = pll_current_language('slug');
        $defaultLanguage = pll_default_language('slug');

        // if current language is default language, return Timber\Image value
        if( $currentLanguage === $defaultLanguage ) return parent::alt();

        $alt = $this->meta('mill3_image_alt_' . $currentLanguage);
        return \trim(\wp_strip_all_tags($alt));
    }

    /**
     * Convert this image into an ACF file/image array (same shape as an ACF field with
     * return_format 'array'), so it can be passed to templates expecting ACF values,
     * e.g. partial/media.twig : { 'media': { 'file': post.thumbnail.to_acf_array } }
     *
     * @return array|null
     */
    public function to_acf_array(): ?array {
        if( !$this->ID ) return null;

        // ACF not available : minimal array, enough for file-filters (is_image, media_aspect_ratio, ...) and get_image()
        if( !\function_exists('acf_get_attachment') ) {
            return [
                'ID' => $this->ID,
                'id' => $this->ID,
                'url' => $this->src(),
                'alt' => $this->alt(),
                'width' => $this->width(),
                'height' => $this->height(),
            ];
        }

        $attachment = \acf_get_attachment($this->ID);
        return $attachment ?: null;
    }
}
