<?php
/**
 * Plugin Name: AI Website Builder Next.js Draft Preview
 * Description: Sends draft WordPress Pages to the protected Next.js preview route.
 */

function aiwb_filter_next_draft_preview_link( $preview_link, $post ) {
		if ( ! $post instanceof WP_Post || 'page' !== $post->post_type || 'draft' !== $post->post_status ) {
			return $preview_link;
		}

		if ( ! defined( 'AIWB_NEXT_PREVIEW_URL' ) || ! defined( 'AIWB_PREVIEW_SECRET' ) ) {
			return $preview_link;
		}

		$page_id = absint( $post->ID );
		$expires = time() + ( 5 * MINUTE_IN_SECONDS );
		$message = sprintf( 'page:%d:%d', $page_id, $expires );
		$signature = hash_hmac( 'sha256', $message, AIWB_PREVIEW_SECRET );

		return add_query_arg(
			array(
				'page_id'   => $page_id,
				'expires'   => $expires,
				'signature' => $signature,
			),
			trailingslashit( AIWB_NEXT_PREVIEW_URL ) . 'api/wordpress-preview'
		);
}

add_filter( 'preview_post_link', 'aiwb_filter_next_draft_preview_link', 10, 2 );
add_filter( 'preview_page_link', 'aiwb_filter_next_draft_preview_link', 10, 2 );
