<?php

namespace Mill3\Twig;

use Timber\PathHelper;

/**
 *
 * Twig filter : file or image field|is_image
 *
 * To use with ACF file or image fields
 *
 * How to use in twig templates :
 *
 * {% set image = post.get_field('image')|default(null) %}*
 *
 * {% if image|is_image %}
 *   output your image here
 * {% endif %}
 */

class Twig_File_Filters {

    public static function init(): void
    {
        $self = new self();

        \add_filter('timber/twig/filters', [$self, 'add_timber_filters']);
    }


    /**
     * Adds filters to Twig.
     */
    public function add_timber_filters($filters)
    {
        $filters['is_image'] = ['callable' => [$this, 'is_image']];
        $filters['is_gif'] = ['callable' => [$this, 'is_gif']];
        $filters['is_json'] = ['callable' => [$this, 'is_json']];
        $filters['is_svg'] = ['callable' => [$this, 'is_svg']];
        $filters['is_video'] = ['callable' => [$this, 'is_video']];
        $filters['is_rive'] = ['callable' => [$this, 'is_rive']];
        $filters['video_aspect_ratio'] = ['callable' => [$this, 'video_aspect_ratio']];
        $filters['rive_aspect_ratio'] = ['callable' => [$this, 'rive_aspect_ratio']];
        $filters['media_aspect_ratio'] = ['callable' => [$this, 'media_aspect_ratio']];
        $filters['image_sizes_attr'] = ['callable' => [$this, 'image_sizes_attr']];
        $filters['inlined_source'] = ['callable' => [$this, 'inlined_source']];

        return $filters;
    }

    private function check_extension($file, $allowed_extensions) {
        // ACF blocks can refers to deleted IDs from media library and returns a boolean instead of array|id, this prevent PHP error
        if(is_bool($file)) return false;

        $ID = is_int($file) ? $file : (array_key_exists('ID', $file) ? $file['ID'] : $file->ID);
        $src = wp_get_attachment_url($ID);
        $check = wp_check_filetype(PathHelper::basename(strtok($src, "?")), null);

        return in_array($check['ext'], $allowed_extensions);
    }


    /**
     * is_image filter method
     *
     * @param array $file : File array object
     * @return boolean
     */
    public function is_image($file) {
        return $this->check_extension($file, array( 'gif', 'jpg', 'jpeg', 'jpe', 'png', 'webp' ));
    }


    /**
     * is_gif filter method
     *
     * @param array $file : File array object
     * @return boolean
     */
    public function is_gif($file) {
        return $this->check_extension($file, array( 'gif' ));
    }


    /**
     * is_json filter method
     *
     * @param array $file : File array object
     * @return boolean
     */
    public function is_json($file) {
        return $this->check_extension($file, array('json'));
    }


    /**
     * is_svg filter method
     *
     * @param array $file : File array object
     * @return boolean
     */
    public function is_svg($file) {
        return $this->check_extension($file, array('svg'));
    }


    /**
     * is_video filter method
     *
     * @param array $file : File array object
     * @return boolean
     */
    public function is_video($file) {
        return $this->check_extension($file, array('mp4'));
    }

    /**
     * is_rive filter method
     *
     * @param array $file : File array object
     * @return boolean
     */
    public function is_rive($file) {
        return $this->check_extension($file, array('riv'));
    }


    /**
     * video_aspect_ratio filter method
     *
     * @param array $file : File array object
     * @return float
     */
    public function video_aspect_ratio($file) {
        if( !$this->is_video($file) ) return 0;

        $meta = wp_get_attachment_metadata($file['ID']);
        $width = intval($meta['width']);
        $height = intval($meta['height']);

        return $width / $height;
    }

    /**
     * rive_aspect_ratio filter method
     *
     * @param array $file : File array object
     * @return float
     */
    public function rive_aspect_ratio($file) {
        if( !$this->is_rive($file) ) return 0;

        $meta = wp_get_attachment_metadata($file['ID']);
        $width = intval(array_key_exists('width', $meta) ? $meta['width'] : 1);
        $height = intval(array_key_exists('height', $meta) ? $meta['height'] : 1);

        return $width / $height;
    }

    /**
     * media_aspect_ratio filter method
     *
     * Resolves the aspect ratio of an ACF Media field value ({file, mobile, ...}),
     * dispatching on each file's datatype (image, video or Rive). When no
     * dedicated mobile file is set, the main file's ratio is reused.
     *
     * @param array $media : ACF Media field value
     * @return array{file: float, mobile: float}
     */
    public function media_aspect_ratio($media) {
        $empty = array('file' => 0, 'mobile' => 0, 'tablet' => 0);

        // validate $media structure : must be an array holding a valid 'file' entry
        if( !is_array($media) || empty($media['file']) || is_bool($media['file']) ) return $empty;

        $file_ratio = $this->file_aspect_ratio($media['file']);

        // mobile file : fallback to the main file's ratio when not set or invalid
        $mobile_ratio = ( !empty($media['mobile']) && !is_bool($media['mobile']) )
            ? $this->file_aspect_ratio($media['mobile'])
            : $file_ratio;

        // tablet file : fallback to the main file's ratio when not set or invalid
        $tablet_ratio = ( !empty($media['tablet']) && !is_bool($media['tablet']) )
            ? $this->file_aspect_ratio($media['tablet'])
            : $file_ratio;

        return array(
            'file'   => $file_ratio,
            'mobile' => $mobile_ratio,
            'tablet' => $tablet_ratio,
        );
    }


    /**
     * image_sizes_attr filter method
     *
     * Transforms a per-breakpoint sizes array into a string for the <img> sizes attribute.
     * Breakpoints are : 0, 576, 768, 1024, 1200, 1441, 1800. A null value skips a breakpoint
     * (previous size is reused). The last defined size is appended without media query.
     *
     * {{ ['100vw', null, null, '50vw', null, null, '1800px']|image_sizes_attr }}
     *
     * @param array $sizes : sizes with units (px, vw, %, etc..) per breakpoint
     * @return string|null : null when input is invalid or no size is defined
     */
    public function image_sizes_attr($sizes) {
        if( !is_array($sizes) ) return null;

        $breakpoints = array(0, 576, 768, 1024, 1200, 1441, 1800);
        $rules = array();
        $size = null;
        $min = null;

        foreach( array_values($sizes) as $i => $s ) {
            if( $s === null || !isset($breakpoints[$i]) ) continue;

            // first defined size : save it for later
            if( $size === null ) {
                $size = $s;
                continue;
            }

            // new size found : close previous rule with max-width
            $max = $breakpoints[$i] - 1;
            $rules[] = $min !== null
                ? "(min-width: {$min}px) and (max-width: {$max}px) {$size}"
                : "(max-width: {$max}px) {$size}";

            $size = $s;
            $min = $breakpoints[$i];
        }

        // last rule has no media query
        if( $size !== null ) $rules[] = $size;

        return $rules ? implode(', ', $rules) : null;
    }


    /**
     * Resolve the aspect ratio of a single file, dispatching by datatype (image, video or Rive)
     *
     * @param array $file : File array object
     * @return float
     */
    private function file_aspect_ratio($file) {
        if( $this->is_rive($file) ) return $this->rive_aspect_ratio($file);
        if( $this->is_video($file) ) return $this->video_aspect_ratio($file);

        $image = \Timber\Timber::get_image($file);
        return $image ? ($image->aspect() ?? 0) : 0;
    }

    /**
     * inlined_source filter method
     *
     * Inline an SVG media file: {{ get_image(id)|inlined_source }} / {{ attachment_id|inlined_source }}
     * Replaces source(get_image(x).file_loc), which breaks on hosts with open_basedir (Twig loader path resolution).
     * Only .svg files under wp-content are read, anything else returns ''.
     *
     * @param \Timber\Attachment|array|int|string $file : Timber attachment/image, ACF file array, ACF icon_picker value, attachment ID or path
     * @return string
     */
    public function inlined_source($file) {
        if( $file instanceof \Timber\Attachment ) $path = $file->file_loc(); // Timber\Image extends Attachment
        elseif( is_array($file) && isset($file['ID']) ) $path = get_attached_file((int) $file['ID']);
        elseif( is_array($file) && array_key_exists('type', $file) && array_key_exists('value', $file) ) $path = \Mill3\Twig\get_icon_picker_path($file); // ACF icon_picker value
        elseif( is_numeric($file) ) $path = get_attached_file((int) $file);
        else $path = is_string($file) ? $file : '';

        $path = $path ? realpath($path) : false;
        $root = realpath(WP_CONTENT_DIR);
        if( !$path || !$root || !str_starts_with($path, $root . DIRECTORY_SEPARATOR) ) return '';
        if( !in_array(strtolower(pathinfo($path, PATHINFO_EXTENSION)), array('svg'), true) ) return '';

        return (string) file_get_contents($path);
    }



}

Twig_File_Filters::init();
