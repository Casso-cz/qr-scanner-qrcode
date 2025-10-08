<?php
/**
 * Plugin Name: QR Scanner Popup utilizing html5-qrcode library
 * Description: With shortcode [qr_scanner_button label="button label"], adds a "Start QR scanner" button that then shows a popup with camera feed and lenz selector.
 * Version: 1.0.2
 * Author: Johnny Dočkal
 */
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class QR_Scanner_Qrcode_Plugin {

    public function __construct() {
        add_shortcode( 'qr_scanner_button', [ $this, 'render_shortcode' ] );
        add_action( 'wp_enqueue_scripts', [ $this, 'enqueue_assets' ] );
    }

    public function enqueue_assets() {
        $plugin_url = plugin_dir_url( __FILE__ );

        // Html5Qrcode library
        wp_enqueue_script(
            'html5-qrcode',
            $plugin_url . 'assets/html5-qrcode.min.js',
            [],
            null,
            true
        );

        // Our JS
        wp_enqueue_script(
            'qr-scanner-init',
            $plugin_url . 'assets/qr-scanner-init.js',
            [ 'html5-qrcode' ],
            filemtime( plugin_dir_path( __FILE__ ) . 'assets/qr-scanner-init.js' ),
            true
        );

        // Our CSS
        wp_enqueue_style(
            'qr-scanner-styles',
            $plugin_url . 'assets/qr-scanner-styles.css',
            [],
            filemtime( plugin_dir_path( __FILE__ ) . 'assets/qr-scanner-styles.css' )
        );
    }

    public function render_shortcode( $atts ) {
        $atts = shortcode_atts(
            ['label' => 'Spustit QR skener', 'redirect_message' => 'Přesměrovávám...'],
            $atts,
            'qr_scanner_button'
        );
        $label = esc_html( $atts['label'] );
        $redirectMessage = esc_html( $atts['redirect_message'] );
        return '
        <div id="qr-scanner-wrapper">
            <button id="qr-scanner-button">' . $label . '</button>
            <div id="qr-scanner-modal">
                <div id="qr-scanner-modal-content">
                    <h2>QR skener</h2>  
                    <button id="qr-scanner-button-close">&times;</button>                  
                    <div id="qr-scanner-reader"></div>
                    <div id="qr-scanner-selector-wrapper">
                        <label for="qr-scanner-selector">Vybrat kameru:</label>
                        <select id="qr-scanner-selector"></select>
                    </div>   
                </div>
            </div>
            <div id="qr-scanner-modal-redirect" style="display:none;">
                <div id="qr-scanner-modal-redirect-content">
                    <div id="qr-scanner-spinner"></div>
                    <p>' . $redirectMessage . '</p>
                </div>
            </div>
        </div>';
    }
}

new QR_Scanner_Qrcode_Plugin();