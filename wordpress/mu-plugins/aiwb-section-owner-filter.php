<?php
/**
 * Plugin Name: AI Website Builder Section Owner Filter
 * Description: Limits Page/Post Section selectors to sections owned by the selected website.
 * Version: 1.0.0
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Normalize an ACF Post Object or Post ID to an integer ID. */
function aiwb_related_post_id( $value ) {
	if ( is_object( $value ) && isset( $value->ID ) ) {
		return absint( $value->ID );
	}

	return absint( $value );
}

/**
 * Read the current Website Owner selection, including unsaved editor changes.
 */
function aiwb_get_selected_website_owner_id( $post_id, $owner_field_key ) {
	$submitted_fields = isset( $_POST['acf'] ) && is_array( $_POST['acf'] )
		? wp_unslash( $_POST['acf'] )
		: array();

	if ( isset( $submitted_fields[ $owner_field_key ] ) ) {
		return absint( $submitted_fields[ $owner_field_key ] );
	}

	$post_id = absint( $post_id );
	return $post_id ? aiwb_related_post_id( get_field( 'website_owner', $post_id ) ) : 0;
}

/**
 * Find Pages owned by a Website. Sections currently point to their owning Page.
 */
function aiwb_get_website_page_ids( $website_id ) {
	if ( ! $website_id ) {
		return array();
	}

	return get_posts(
		array(
			'post_type'              => 'page',
			'post_status'            => array( 'publish', 'draft', 'pending', 'private', 'future' ),
			'posts_per_page'         => -1,
			'fields'                 => 'ids',
			'no_found_rows'          => true,
			'update_post_meta_cache' => false,
			'update_post_term_cache' => false,
			'meta_query'             => array(
				array(
					'key'     => 'website_owner',
					'value'   => (string) $website_id,
					'compare' => '=',
				),
			),
		)
	);
}

/**
 * Restrict an ACF Section selector to the selected Website's Pages.
 */
function aiwb_filter_section_choices_by_website( $args, $field, $post_id ) {
	$field_settings = array(
		'page_sections' => 'field_6b0c56bf8bedb',
		'post_sections' => 'field_6b1000000003',
	);

	$field_name = isset( $field['name'] ) ? $field['name'] : '';
	if ( ! isset( $field_settings[ $field_name ] ) ) {
		return $args;
	}

	$website_id = aiwb_get_selected_website_owner_id( $post_id, $field_settings[ $field_name ] );
	$page_ids   = aiwb_get_website_page_ids( $website_id );

	$args['post_type']   = array( 'section' );
	$args['post_status'] = array( 'publish', 'draft' );

	if ( empty( $page_ids ) ) {
		$args['post__in'] = array( 0 );
		return $args;
	}

	$args['meta_query'][] = array(
		'key'     => 'section_owner',
		'value'   => array_map( 'strval', $page_ids ),
		'compare' => 'IN',
	);

	return $args;
}
add_filter( 'acf/fields/post_object/query/name=page_sections', 'aiwb_filter_section_choices_by_website', 10, 3 );
add_filter( 'acf/fields/post_object/query/name=post_sections', 'aiwb_filter_section_choices_by_website', 10, 3 );

/**
 * Reject stale or manually submitted cross-tenant Section selections.
 */
function aiwb_validate_section_website_owner( $valid, $value, $field, $input ) {
	if ( true !== $valid || empty( $value ) ) {
		return $valid;
	}

	$field_name = isset( $field['name'] ) ? $field['name'] : '';
	$settings   = array(
		'page_sections' => array( 'owner_key' => 'field_6b0c56bf8bedb', 'owner_meta' => 'website_owner' ),
		'post_sections' => array( 'owner_key' => 'field_6b1000000003', 'owner_meta' => 'website_owner' ),
	);
	if ( ! isset( $settings[ $field_name ] ) ) {
		return $valid;
	}

	$post_id    = isset( $_POST['post_ID'] ) ? absint( wp_unslash( $_POST['post_ID'] ) ) : 0;
	$website_id = aiwb_get_selected_website_owner_id( $post_id, $settings[ $field_name ]['owner_key'] );
	$page_ids   = aiwb_get_website_page_ids( $website_id );
	$selected   = is_array( $value ) ? $value : array( $value );

	foreach ( $selected as $section ) {
		$section_id = is_object( $section ) && isset( $section->ID ) ? absint( $section->ID ) : absint( $section );
		$owner_page = $section_id ? aiwb_related_post_id( get_field( 'section_owner', $section_id ) ) : 0;
		if ( ! $owner_page || ! in_array( $owner_page, array_map( 'absint', $page_ids ), true ) ) {
			return __( 'Choose Sections owned by the selected Website only.', 'aiwb' );
		}
	}

	return $valid;
}
add_filter( 'acf/validate_value/name=page_sections', 'aiwb_validate_section_website_owner', 10, 4 );
add_filter( 'acf/validate_value/name=post_sections', 'aiwb_validate_section_website_owner', 10, 4 );

/**
 * Send the unsaved Website Owner field value with ACF's Select2 search request.
 */
function aiwb_enqueue_section_owner_filter_script() {
	if ( ! function_exists( 'acf' ) ) {
		return;
	}

	$script = <<<'JS'
(function($, acf) {
	if (!acf || !acf.add_filter) return;
	acf.add_filter('select2_ajax_data', function(data) {
		var ownerFields = {
			field_6b1000000002: 'field_6b0c56bf8bedb',
			field_6b1000000004: 'field_6b1000000003'
		};
		var ownerKey = ownerFields[data.field_key];
		if (!ownerKey) return data;
		var ownerInput = document.querySelector('[name="acf[' + ownerKey + ']"]');
		data.website_owner = ownerInput ? ownerInput.value : '';
		return data;
	});
})(jQuery, window.acf);
JS;

	wp_add_inline_script( 'acf-input', $script, 'after' );
}
add_action( 'acf/input/admin_enqueue_scripts', 'aiwb_enqueue_section_owner_filter_script' );
