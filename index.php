<?php
/**
 * Interior Automate SaaS Operating System
 * Developed by FeSan InfoTech
 * 
 * Production Entry Point for PHP / HTML Web Hosting (cPanel, Hostinger, GoDaddy, Apache, Nginx)
 */

// Security & Performance Headers
header("X-Frame-Options: SAMEORIGIN");
header("X-XSS-Protection: 1; mode=block");
header("X-Content-Type-Options: nosniff");
header("Referrer-Policy: strict-origin-when-cross-origin");

// Serve primary application
if (file_exists(__DIR__ . '/index.html')) {
    include_once __DIR__ . '/index.html';
} else {
    echo "<h1>Interior Automate Suite</h1><p>index.html not found. Please ensure all extracted files are in the same folder.</p>";
}
?>