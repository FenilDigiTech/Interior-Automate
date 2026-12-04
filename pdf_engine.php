<?php
/**
 * ==============================================================================
 * INTERIOR AUTOMATE — HIGH-FIDELITY VECTOR ARCHITECTURAL PDF GENERATOR ENGINE
 * ==============================================================================
 * Generates compliant, multi-page vector PDF documents without external binaries.
 * Features:
 * - Dynamic text wrapping with Helvetica AFM font metric calculations.
 * - Auto-growing table rows and automatic repeating table headers across page breaks.
 * - WinAnsiEncoding (Windows-1252) with clean transliteration and bullet support (\x95).
 * - GD-based JPEG XObject image embedding (logo and signature).
 * - Full commercial terms, GST calculation, milestone stages, and signatures.
 * ==============================================================================
 */

class InteriorProposalPDF {
    private $pages = [];
    private $currentPage = -1;
    private $curY = 36;
    private $pageW = 595.28; // A4 Width (210mm in points)
    private $pageH = 841.89; // A4 Height (297mm in points)
    private $margin = 36;    // 0.5 inch margins (36pt)
    private $contentW = 523.28; // 595.28 - 72

    private $images = []; // Array of embedded image objects: ['name' => '/Im1', 'data' => $jpgBinary, 'width' => W, 'height' => H]

    private static $helveticaWidths = [
        32 => 278, 33 => 278, 34 => 355, 35 => 556, 36 => 556, 37 => 889, 38 => 667, 39 => 191,
        40 => 333, 41 => 333, 42 => 389, 43 => 584, 44 => 278, 45 => 333, 46 => 278, 47 => 278,
        48 => 556, 49 => 556, 50 => 556, 51 => 556, 52 => 556, 53 => 556, 54 => 556, 55 => 556,
        56 => 556, 57 => 556, 58 => 278, 59 => 278, 60 => 584, 61 => 584, 62 => 584, 63 => 556,
        64 => 1015, 65 => 667, 66 => 667, 67 => 722, 68 => 722, 69 => 667, 70 => 611, 71 => 778,
        72 => 722, 73 => 278, 74 => 500, 75 => 667, 76 => 556, 77 => 833, 78 => 722, 79 => 778,
        80 => 667, 81 => 778, 82 => 722, 83 => 667, 84 => 611, 85 => 722, 86 => 667, 87 => 944,
        88 => 667, 89 => 667, 90 => 611, 91 => 278, 92 => 278, 93 => 278, 94 => 469, 95 => 556,
        96 => 222, 97 => 556, 98 => 556, 99 => 500, 100 => 556, 101 => 556, 102 => 278, 103 => 556,
        104 => 556, 105 => 222, 106 => 222, 107 => 500, 108 => 222, 109 => 833, 110 => 556, 111 => 556,
        112 => 556, 113 => 556, 114 => 333, 115 => 500, 116 => 278, 117 => 556, 118 => 500, 119 => 722,
        120 => 500, 121 => 500, 122 => 500, 123 => 334, 124 => 260, 125 => 334, 126 => 584,
        130 => 222, 131 => 222, 132 => 333, 133 => 1000, 134 => 556, 135 => 556, 136 => 333, 137 => 1000,
        138 => 667, 139 => 333, 140 => 1000, 145 => 222, 146 => 222, 147 => 355, 148 => 355, 149 => 350,
        150 => 500, 151 => 1000, 152 => 333, 153 => 1000, 154 => 667, 155 => 333, 156 => 1000, 159 => 667,
        160 => 278, 161 => 333, 162 => 556, 163 => 556, 164 => 556, 165 => 556, 166 => 260, 167 => 556,
        168 => 333, 169 => 737, 170 => 370, 171 => 556, 172 => 584, 173 => 333, 174 => 737, 175 => 333,
        176 => 400, 177 => 584, 178 => 333, 179 => 333, 180 => 333, 181 => 576, 182 => 556, 183 => 278,
        184 => 333, 185 => 333, 186 => 365, 187 => 556, 188 => 834, 189 => 834, 190 => 834, 191 => 611,
        192 => 667, 193 => 667, 194 => 667, 195 => 667, 196 => 667, 197 => 667, 198 => 1000, 199 => 722,
        200 => 667, 201 => 667, 202 => 667, 203 => 667, 204 => 278, 205 => 278, 206 => 278, 207 => 278,
        208 => 722, 209 => 722, 210 => 778, 211 => 778, 212 => 778, 213 => 778, 214 => 778, 215 => 584,
        216 => 778, 217 => 722, 218 => 722, 219 => 722, 220 => 722, 221 => 667, 222 => 667, 223 => 611,
        224 => 556, 225 => 556, 226 => 556, 227 => 556, 228 => 556, 229 => 556, 230 => 889, 231 => 500,
        232 => 556, 233 => 556, 234 => 556, 235 => 556, 236 => 222, 237 => 222, 238 => 222, 239 => 222,
        240 => 556, 241 => 556, 242 => 556, 243 => 556, 244 => 556, 245 => 556, 246 => 556, 247 => 584,
        248 => 611, 249 => 556, 250 => 556, 251 => 556, 252 => 556, 253 => 500, 254 => 556, 255 => 500
    ];

    public function __construct() {
        $this->addPage();
    }

    public function addPage() {
        $this->currentPage++;
        $this->pages[$this->currentPage] = "";
        $this->curY = $this->margin;
    }

    public function getCurY() {
        return $this->curY;
    }

    public function setCurY($y) {
        $this->curY = $y;
    }

    public function checkPageBreak($neededHeight, $onNewPage = null) {
        if (($this->curY + $neededHeight) > ($this->pageH - 45)) {
            $this->addPage();
            if (is_callable($onNewPage)) {
                call_user_func($onNewPage, $this);
            }
            return true;
        }
        return false;
    }

    /**
     * Sanitizes UTF-8 strings for Windows-1252 PDF rendering.
     * Replaces symbols, bullets, currency, quotes, and strips emojis.
     */
    public static function sanitizeText($text) {
        if (!is_string($text) || $text === '') {
            return '';
        }

        // Common currency and typographical replacements
        $replacements = [
            '₹' => 'Rs. ',
            '•' => chr(149), // WinAnsi bullet
            '–' => chr(150), // en-dash
            '—' => chr(151), // em-dash
            '‘' => chr(145), // left single quote
            '’' => chr(146), // right single quote
            '“' => chr(147), // left double quote
            '”' => chr(148), // right double quote
            '✓' => '',
            '✔' => '',
            '✗' => '',
            '✕' => '',
            '™' => chr(153),
            '®' => chr(174),
            '©' => chr(169),
            '…' => '...',
            ' ' => ' ' // Non-breaking space to regular space
        ];
        $str = strtr($text, $replacements);

        // Remove Unicode Emoji ranges
        $emojiRegex = '/[\x{1F600}-\x{1F64F}\x{1F300}-\x{1F5FF}\x{1F680}-\x{1F6FF}\x{1F700}-\x{1F77F}\x{1F780}-\x{1F7FF}\x{1F800}-\x{1F8FF}\x{1F900}-\x{1F9FF}\x{1FA00}-\x{1FA6F}\x{1FA70}-\x{1FAFF}\x{2600}-\x{26FF}\x{2700}-\x{27BF}]/u';
        $str = preg_replace($emojiRegex, '', $str);

        // Convert to Windows-1252 using iconv with transliteration
        if (function_exists('iconv')) {
            $converted = @iconv('UTF-8', 'Windows-1252//TRANSLIT//IGNORE', $str);
            if ($converted !== false) {
                $str = $converted;
            }
        }

        return $str;
    }

    /**
     * Calculates width of string in points using Helvetica font metrics.
     */
    public function getStringWidth($text, $fontSize = 9, $bold = false) {
        $clean = self::sanitizeText($text);
        $w = 0;
        $len = strlen($clean);
        $multiplier = $bold ? 1.06 : 1.0;

        for ($i = 0; $i < $len; $i++) {
            $ord = ord($clean[$i]);
            $charWidth = isset(self::$helveticaWidths[$ord]) ? self::$helveticaWidths[$ord] : 556;
            $w += $charWidth;
        }

        return ($w * $multiplier * $fontSize) / 1000.0;
    }

    /**
     * Splits text into multiple lines that fit within $maxWidth points.
     * Respects explicit line breaks and splits cleanly between words.
     */
    public function wrapText($text, $maxWidth, $fontSize = 9, $bold = false) {
        $sanitized = self::sanitizeText($text);
        $lines = [];
        $rawParagraphs = explode("\n", str_replace(["\r\n", "\r"], "\n", $sanitized));

        foreach ($rawParagraphs as $para) {
            $para = trim($para);
            if ($para === '') {
                $lines[] = '';
                continue;
            }

            $words = preg_split('/\s+/', $para);
            $currentLine = '';

            foreach ($words as $word) {
                if ($word === '') continue;

                $testLine = ($currentLine === '') ? $word : ($currentLine . ' ' . $word);
                $testWidth = $this->getStringWidth($testLine, $fontSize, $bold);

                if ($testWidth <= $maxWidth) {
                    $currentLine = $testLine;
                } else {
                    if ($currentLine !== '') {
                        $lines[] = $currentLine;
                        $currentLine = $word;
                    } else {
                        // Word itself is longer than maxWidth: break characters safely
                        $accum = '';
                        $wLen = strlen($word);
                        for ($c = 0; $c < $wLen; $c++) {
                            $char = $word[$c];
                            if ($this->getStringWidth($accum . $char, $fontSize, $bold) > $maxWidth && $accum !== '') {
                                $lines[] = $accum;
                                $accum = $char;
                            } else {
                                $accum .= $char;
                            }
                        }
                        $currentLine = $accum;
                    }
                }
            }

            if ($currentLine !== '') {
                $lines[] = $currentLine;
            }
        }

        return count($lines) > 0 ? $lines : [''];
    }

    /**
     * Embeds a JPEG/PNG/WebP image data URL as a PDF XObject stream.
     * Validates data URI, dimensions, decoded byte size, and flattens transparency onto white.
     */
    public function registerImage($imgSource) {
        if (empty($imgSource) || !is_string($imgSource)) {
            return null;
        }

        // Accept ONLY data:image/(png|jpeg|jpg|webp|gif);base64 URIs
        if (!preg_match('#^data:image/(png|jpeg|jpg|webp|gif);base64,#i', $imgSource)) {
            return null;
        }

        $pos = strpos($imgSource, 'base64,');
        if ($pos === false) {
            return null;
        }

        $base64Data = substr($imgSource, $pos + 7);
        $rawBytes = base64_decode($base64Data, true);

        if (!$rawBytes || strlen($rawBytes) < 32) {
            return null;
        }

        // Max decoded bytes: 3 MB (3,145,728 bytes)
        if (strlen($rawBytes) > 3145728) {
            return null;
        }

        if (!function_exists('getimagesizefromstring') || !function_exists('imagecreatefromstring')) {
            return null;
        }

        // Validate image size & dimensions before processing
        $info = @getimagesizefromstring($rawBytes);
        if (!$info || !isset($info[0]) || !isset($info[1])) {
            return null;
        }

        $origW = (int)$info[0];
        $origH = (int)$info[1];

        // Reject if width or height > 4000 px or pixel area > 12,000,000
        if ($origW <= 0 || $origH <= 0 || $origW > 4000 || $origH > 4000 || ($origW * $origH) > 12000000) {
            return null;
        }

        $gdImg = @imagecreatefromstring($rawBytes);
        if (!$gdImg) {
            return null;
        }

        // Flatten transparency onto a solid white background canvas
        $canvas = imagecreatetruecolor($origW, $origH);
        if (!$canvas) {
            if (PHP_VERSION_ID < 80000 && is_resource($gdImg)) @imagedestroy($gdImg);
            return null;
        }

        $white = imagecolorallocate($canvas, 255, 255, 255);
        imagefilledrectangle($canvas, 0, 0, $origW, $origH, $white);
        imagealphablending($canvas, true);
        imagecopy($canvas, $gdImg, 0, 0, 0, 0, $origW, $origH);

        // Convert image to JPEG buffer
        ob_start();
        imagejpeg($canvas, null, 90);
        $jpgData = ob_get_clean();

        if (PHP_VERSION_ID < 80000) {
            if (is_resource($gdImg)) @imagedestroy($gdImg);
            if (is_resource($canvas)) @imagedestroy($canvas);
        }

        if (!$jpgData) {
            return null;
        }

        $imgIdx = count($this->images) + 1;
        $imgObj = [
            'name' => '/Im' . $imgIdx,
            'width' => $origW,
            'height' => $origH,
            'data' => $jpgData
        ];
        $this->images[] = $imgObj;
        return $imgObj;
    }

    /**
     * Draws an embedded image maintaining aspect ratio within $maxW x $maxH.
     */
    public function drawImage($imgObj, $x, $y, $maxW, $maxH) {
        if (!$imgObj || empty($imgObj['data'])) return;

        $origW = $imgObj['width'];
        $origH = $imgObj['height'];
        if ($origW <= 0 || $origH <= 0) return;

        $ratio = min($maxW / $origW, $maxH / $origH);
        $renderW = $origW * $ratio;
        $renderH = $origH * $ratio;

        $pdfY = $this->pageH - ($y + $renderH);

        $cmd = "q\n";
        $cmd .= sprintf("%.2f 0 0 %.2f %.2f %.2f cm\n", $renderW, $renderH, $x, $pdfY);
        $cmd .= $imgObj['name'] . " Do\n";
        $cmd .= "Q\n";

        $this->pages[$this->currentPage] .= $cmd;
    }

    public function drawRect($x, $y, $w, $h, $fillColor = null, $strokeColor = null, $lineWidth = 1) {
        $pdfY = $this->pageH - ($y + $h);
        $cmd = "q\n";
        if ($lineWidth > 0) {
            $cmd .= sprintf("%.2f w\n", $lineWidth);
        }
        if ($strokeColor) {
            $cmd .= sprintf("%.3f %.3f %.3f RG\n", $strokeColor[0]/255, $strokeColor[1]/255, $strokeColor[2]/255);
        }
        if ($fillColor) {
            $cmd .= sprintf("%.3f %.3f %.3f rg\n", $fillColor[0]/255, $fillColor[1]/255, $fillColor[2]/255);
        }
        $cmd .= sprintf("%.2f %.2f %.2f %.2f re\n", $x, $pdfY, $w, $h);
        if ($fillColor && $strokeColor) {
            $cmd .= "B\n";
        } elseif ($fillColor) {
            $cmd .= "f\n";
        } else {
            $cmd .= "S\n";
        }
        $cmd .= "Q\n";
        $this->pages[$this->currentPage] .= $cmd;
    }

    public function drawLine($x1, $y1, $x2, $y2, $color = [15, 23, 42], $width = 1) {
        $pdfY1 = $this->pageH - $y1;
        $pdfY2 = $this->pageH - $y2;
        $cmd = "q\n";
        $cmd .= sprintf("%.2f w\n", $width);
        $cmd .= sprintf("%.3f %.3f %.3f RG\n", $color[0]/255, $color[1]/255, $color[2]/255);
        $cmd .= sprintf("%.2f %.2f m %.2f %.2f l S\n", $x1, $pdfY1, $x2, $pdfY2);
        $cmd .= "Q\n";
        $this->pages[$this->currentPage] .= $cmd;
    }

    public function drawText($x, $y, $txt, $size = 9, $bold = false, $italic = false, $color = [15, 23, 42]) {
        $font = "/F1";
        if ($bold && $italic) $font = "/F4";
        elseif ($bold) $font = "/F2";
        elseif ($italic) $font = "/F3";

        $pdfY = $this->pageH - $y;
        $sanitized = self::sanitizeText($txt);
        $cleanTxt = str_replace(["\\", "(", ")", "\r", "\n"], ["\\\\", "\\(", "\\)", "", " "], $sanitized);
        
        $cmd = "BT\n";
        $cmd .= $font . " " . sprintf("%.2f", $size) . " Tf\n";
        $cmd .= sprintf("%.3f %.3f %.3f rg\n", $color[0]/255, $color[1]/255, $color[2]/255);
        $cmd .= sprintf("%.2f %.2f Td\n", $x, $pdfY);
        $cmd .= "(" . $cleanTxt . ") Tj\n";
        $cmd .= "ET\n";
        $this->pages[$this->currentPage] .= $cmd;
    }

    public function formatINR($num) {
        $n = round((float)$num);
        return number_format($n);
    }

    /**
     * Builds complete multi-page architectural proposal from quotation datastore.
     */
    public function buildProposal($quote, $profile = null, $offers = []) {
        if (!$profile || !is_array($profile)) {
            $profile = [
                'name' => 'Interior Automate Studio',
                'tagline' => 'Architectural & Interior Design Studio',
                'address' => 'Studio Hub, Main Boulevard, Gujarat, India',
                'phone' => '+91 98765 43210',
                'email' => 'contact@interiorautomate.com',
                'gst' => '24AAACI1234A1Z5',
                'owner' => 'Design Director'
            ];
        }

        // Register Images (Logo & Signature) if available
        $logoObj = null;
        if (!empty($profile['logo'])) {
            $logoObj = $this->registerImage($profile['logo']);
        }
        if (!$logoObj && file_exists(__DIR__ . '/granvella_logo.jpg')) {
            $logoObj = $this->registerImage(__DIR__ . '/granvella_logo.jpg');
        }

        $signatureObj = null;
        if (!empty($profile['signature'])) {
            $signatureObj = $this->registerImage($profile['signature']);
        }

        // Calculate Totals safely
        $rawSubtotal = 0;
        $sections = isset($quote['sections']) && is_array($quote['sections']) ? $quote['sections'] : [];
        foreach ($sections as $sec) {
            $items = isset($sec['items']) && is_array($sec['items']) ? $sec['items'] : [];
            foreach ($items as $it) {
                $rawSubtotal += isset($it['amount']) ? (float)$it['amount'] : 0;
            }
        }

        $discountAmount = 0;
        if (!empty($quote['appliedCoupon']) && is_array($offers)) {
            foreach ($offers as $o) {
                if (isset($o['code']) && $o['code'] === $quote['appliedCoupon']) {
                    if (isset($o['type']) && $o['type'] === 'percent') {
                        $discountAmount = round(($rawSubtotal * (float)$o['value']) / 100);
                    } else {
                        $discountAmount = (float)$o['value'];
                    }
                    break;
                }
            }
        }

        $taxableSubtotal = max(0, $rawSubtotal - $discountAmount);
        $isGST = !empty($quote['includeGST']);
        $gstAmount = $isGST ? round($taxableSubtotal * 0.18) : 0;
        $cgstAmount = $isGST ? round($taxableSubtotal * 0.09) : 0;
        $sgstAmount = $isGST ? round($taxableSubtotal * 0.09) : 0;
        $netPayableTotal = $taxableSubtotal + $gstAmount;

        // ==============================================================================
        // 1. TOP HEADER & BRAND SECTION
        // ==============================================================================
        $startY = $this->curY;
        $studioName = !empty($profile['name']) ? $profile['name'] : 'Interior Design Studio';
        $tagline = !empty($profile['tagline']) ? $profile['tagline'] : 'Architectural & Interior Design';

        $textLeftX = $this->margin;
        if ($logoObj) {
            $this->drawImage($logoObj, $this->margin, $startY, 75, 45);
            $textLeftX = $this->margin + 82;
        }

        $this->drawText($textLeftX, $startY + 13, $studioName, 13.5, true, false, [15, 23, 42]);
        $this->drawText($textLeftX, $startY + 25, strtoupper($tagline), 7, true, false, [180, 140, 54]);
        
        $addrParts = [];
        if (!empty($profile['address'])) $addrParts[] = $profile['address'];
        if (!empty($profile['phone'])) $addrParts[] = 'Ph: ' . $profile['phone'];
        if (!empty($profile['email'])) $addrParts[] = $profile['email'];
        $addressLine = implode(' | ', $addrParts);
        if (empty($addressLine)) $addressLine = 'Studio Hub, Main Boulevard, Gujarat, India';

        $this->drawText($textLeftX, $startY + 37, mb_substr($addressLine, 0, 70, 'UTF-8'), 7, false, false, [71, 85, 105]);
        $gstinText = !empty($profile['gst']) ? $profile['gst'] : 'Exempted / Unregistered';
        $this->drawText($textLeftX, $startY + 48, "GSTIN: " . $gstinText, 7, true, false, [15, 23, 42]);

        // Right Meta Box
        $boxW = 205;
        $boxX = $this->pageW - $this->margin - $boxW;
        $this->drawRect($boxX, $startY, $boxW, 58, [248, 250, 252], [203, 213, 225], 0.75);

        $clientName = !empty($quote['client']) ? $quote['client'] : 'Valued Client';
        $clientPhone = !empty($quote['phone']) ? $quote['phone'] : '+91 98765 43210';
        $quoteId = !empty($quote['id']) ? $quote['id'] : 'EST-2026';
        $quoteDate = !empty($quote['date']) ? $quote['date'] : date('Y-m-d');
        $quoteRev = !empty($quote['revision']) ? $quote['revision'] : 'R0';
        $siteAddr = !empty($quote['address']) ? $quote['address'] : 'Site Location';

        $metaRows = [
            ['ESTIMATE REF', $quoteId],
            ['CLIENT NAME', mb_substr($clientName, 0, 22, 'UTF-8')],
            ['CONTACT NO.', mb_substr($clientPhone, 0, 18, 'UTF-8')],
            ['DATE / REV', $quoteDate . ' (' . $quoteRev . ')'],
            ['SITE LOCATION', mb_substr($siteAddr, 0, 24, 'UTF-8')]
        ];

        $mY = $startY + 9;
        foreach ($metaRows as $row) {
            $this->drawText($boxX + 6, $mY, $row[0] . ':', 6.5, true, false, [71, 85, 105]);
            $this->drawText($boxX + 72, $mY, $row[1], 7, true, false, [15, 23, 42]);
            $mY += 10.5;
        }

        $this->curY = $startY + 66;
        $this->drawLine($this->margin, $this->curY, $this->pageW - $this->margin, $this->curY, [15, 23, 42], 1.5);
        $this->curY += 8;

        // Banner Title
        $this->drawRect($this->margin, $this->curY, $this->contentW, 16, [15, 23, 42]);
        $this->drawText($this->margin + ($this->contentW / 2) - 130, $this->curY + 11, "DETAILED ROOM-WISE ARCHITECTURAL SPECIFICATIONS", 8, true, false, [255, 255, 255]);
        $this->curY += 22;

        // ==============================================================================
        // 2. SECTIONS & DETAILED ITEM TABLES (NO TRUNCATION, WRAPPED TEXT)
        // ==============================================================================
        $renderTableHeader = function($pdfInstance) {
            $pdfInstance->drawRect($pdfInstance->margin, $pdfInstance->curY, $pdfInstance->contentW, 14, [241, 245, 249], [203, 213, 225], 0.5);
            $pdfInstance->drawText($pdfInstance->margin + 4, $pdfInstance->curY + 10, "SR", 6.5, true, false, [15, 23, 42]);
            $pdfInstance->drawText($pdfInstance->margin + 24, $pdfInstance->curY + 10, "ITEM DESCRIPTION", 6.5, true, false, [15, 23, 42]);
            $pdfInstance->drawText($pdfInstance->margin + 225, $pdfInstance->curY + 10, "SIZE / UNIT", 6.5, true, false, [15, 23, 42]);
            $pdfInstance->drawText($pdfInstance->margin + 325, $pdfInstance->curY + 10, "MATERIAL SPEC", 6.5, true, false, [15, 23, 42]);
            $pdfInstance->drawText($pdfInstance->margin + 445, $pdfInstance->curY + 10, "AMOUNT (INR)", 6.5, true, false, [15, 23, 42]);
            $pdfInstance->curY += 14;
        };

        foreach ($sections as $sIdx => $sec) {
            $secName = (!empty($sec['code']) ? ($sec['code'] . ' ') : '') . (!empty($sec['name']) ? $sec['name'] : ('Room ' . ($sIdx + 1)));
            $items = isset($sec['items']) && is_array($sec['items']) ? $sec['items'] : [];

            $this->checkPageBreak(45);
            
            // Section Header Bar
            $this->drawRect($this->margin, $this->curY, $this->contentW, 15, [30, 41, 59]);
            $this->drawText($this->margin + 6, $this->curY + 10.5, strtoupper($secName), 7.5, true, false, [255, 255, 255]);
            $this->curY += 15;

            $renderTableHeader($this);

            $secTotal = 0;
            foreach ($items as $it) {
                $amt = isset($it['amount']) ? (float)$it['amount'] : 0;
                $secTotal += $amt;

                // Word-wrap each column using exact Helvetica metrics
                $nameLines = $this->wrapText($it['name'] ?? '', 195, 7, true);
                $sizeLines = $this->wrapText($it['size'] ?? '', 95, 6.5, false);
                $matLines  = $this->wrapText($it['material'] ?? '', 115, 6.5, false);

                $numLines = max(1, count($nameLines), count($sizeLines), count($matLines));
                $rowHeight = max(14, $numLines * 9.5 + 4);

                $this->checkPageBreak($rowHeight, $renderTableHeader);

                $this->drawRect($this->margin, $this->curY, $this->contentW, $rowHeight, [255, 255, 255], [226, 232, 240], 0.5);

                // Draw Serial Number
                $this->drawText($this->margin + 4, $this->curY + 9.5, (string)($it['sr'] ?? ''), 6.5, false, false, [71, 85, 105]);

                // Draw Item Name lines
                $ny = $this->curY + 9.5;
                foreach ($nameLines as $nl) {
                    $this->drawText($this->margin + 24, $ny, $nl, 7, true, false, [15, 23, 42]);
                    $ny += 9.5;
                }

                // Draw Size lines
                $sy = $this->curY + 9.5;
                foreach ($sizeLines as $sl) {
                    $this->drawText($this->margin + 225, $sy, $sl, 6.5, false, false, [71, 85, 105]);
                    $sy += 9.5;
                }

                // Draw Material lines
                $my = $this->curY + 9.5;
                foreach ($matLines as $ml) {
                    $this->drawText($this->margin + 325, $my, $ml, 6.5, false, false, [71, 85, 105]);
                    $my += 9.5;
                }

                // Draw Amount
                $this->drawText($this->margin + 445, $this->curY + 9.5, "Rs. " . $this->formatINR($amt), 7, true, false, [15, 23, 42]);

                $this->curY += $rowHeight;
            }

            // Section Subtotal Row
            $this->checkPageBreak(15, $renderTableHeader);
            $this->drawRect($this->margin, $this->curY, $this->contentW, 13, [248, 250, 252], [203, 213, 225], 0.5);
            $this->drawText($this->margin + 330, $this->curY + 9, "SECTION TOTAL:", 7, true, false, [15, 23, 42]);
            $this->drawText($this->margin + 440, $this->curY + 9, "Rs. " . $this->formatINR($secTotal), 7.5, true, false, [180, 140, 54]);
            $this->curY += 18;
        }

        // ==============================================================================
        // 3. EXECUTIVE ROOM BREAKDOWN
        // ==============================================================================
        if (count($sections) > 0) {
            $this->checkPageBreak(80);

            $this->drawRect($this->margin, $this->curY, $this->contentW, 15, [30, 41, 59]);
            $this->drawText($this->margin + 6, $this->curY + 10.5, "EXECUTIVE ROOM-WISE PRICE BREAKDOWN (" . count($sections) . " ROOMS)", 7.5, true, false, [255, 255, 255]);
            $this->curY += 15;

            $numRows = ceil(count($sections) / 2);
            $gridH = $numRows * 13 + 8;
            $this->drawRect($this->margin, $this->curY, $this->contentW, $gridH, [248, 250, 252], [203, 213, 225], 0.5);

            $ry = $this->curY + 10;
            foreach ($sections as $idx => $sec) {
                $sTot = 0;
                $items = isset($sec['items']) && is_array($sec['items']) ? $sec['items'] : [];
                foreach ($items as $it) { $sTot += isset($it['amount']) ? (float)$it['amount'] : 0; }
                $colX = ($idx % 2 === 0) ? ($this->margin + 8) : ($this->margin + ($this->contentW / 2) + 8);
                
                $this->drawText($colX, $ry, ($idx + 1) . ". " . mb_substr($sec['name'] ?? '', 0, 24, 'UTF-8'), 7, true, false, [15, 23, 42]);
                $this->drawText($colX + 175, $ry, "Rs. " . $this->formatINR($sTot), 7, true, false, [180, 140, 54]);

                if ($idx % 2 !== 0 || $idx === count($sections) - 1) {
                    $ry += 13;
                }
            }
            $this->curY += $gridH + 12;
        }

        // ==============================================================================
        // 4. INCLUSIONS & EXCLUSIONS (ALL LINES PRINTED WITH WRAPPING)
        // ==============================================================================
        $this->checkPageBreak(75);
        $halfW = ($this->contentW - 10) / 2;
        
        $incLines = [];
        if (!empty($quote['scopeInclusions'])) {
            $rawLines = explode("\n", (string)$quote['scopeInclusions']);
            foreach ($rawLines as $l) {
                $t = trim($l);
                if (!empty($t)) $incLines[] = $t;
            }
        }
        if (empty($incLines)) {
            $incLines = [
                "Turnkey joinery & 1mm branded textured laminates",
                "Soft-close architectural hardware fittings & hinges",
                "Gypsum false ceiling with LED cutouts & wiring",
                "Asian Paints Royale Luxury Emulsion wall finishes"
            ];
        }

        $excLines = [];
        if (!empty($quote['scopeExclusions'])) {
            $rawLines = explode("\n", (string)$quote['scopeExclusions']);
            foreach ($rawLines as $l) {
                $t = trim($l);
                if (!empty($t)) $excLines[] = $t;
            }
        }
        if (empty($excLines)) {
            $excLines = [
                "Major RCC structural demolition or column altering",
                "Direct electronics (TV, Refrigerator, Chimney)",
                "Loose soft furnishings, mattresses & curtains",
                "Society NOC / Municipal meter connection fees"
            ];
        }

        // Wrap each inclusion and exclusion line to fit inside halfW box
        $wrappedInc = [];
        foreach ($incLines as $l) {
            $wLines = $this->wrapText($l, $halfW - 20, 6.5, false);
            foreach ($wLines as $idx => $wl) {
                $wrappedInc[] = ($idx === 0 ? chr(149) . ' ' : '   ') . $wl;
            }
        }

        $wrappedExc = [];
        foreach ($excLines as $l) {
            $wLines = $this->wrapText($l, $halfW - 20, 6.5, false);
            foreach ($wLines as $idx => $wl) {
                $wrappedExc[] = ($idx === 0 ? chr(149) . ' ' : '   ') . $wl;
            }
        }

        $boxHeight = max(55, max(count($wrappedInc), count($wrappedExc)) * 9.5 + 20);

        // Inclusions Box
        $this->drawRect($this->margin, $this->curY, $halfW, $boxHeight, [240, 253, 244], [187, 247, 208], 0.75);
        $this->drawText($this->margin + 6, $this->curY + 11, "SCOPE OF WORK INCLUDED", 7, true, false, [22, 101, 52]);
        $iy = $this->curY + 22;
        foreach ($wrappedInc as $l) {
            $this->drawText($this->margin + 8, $iy, $l, 6.5, false, false, [20, 83, 45]);
            $iy += 9.5;
        }

        // Exclusions Box
        $this->drawRect($this->margin + $halfW + 10, $this->curY, $halfW, $boxHeight, [254, 242, 242], [254, 202, 202], 0.75);
        $this->drawText($this->margin + $halfW + 16, $this->curY + 11, "OUT OF SCOPE / EXCLUSIONS", 7, true, false, [153, 27, 27]);
        $ey = $this->curY + 22;
        foreach ($wrappedExc as $l) {
            $this->drawText($this->margin + $halfW + 16, $ey, $l, 6.5, false, false, [127, 29, 29]);
            $ey += 9.5;
        }

        $this->curY += $boxHeight + 10;

        // ==============================================================================
        // 5. COMMERCIAL TOTALS BOX
        // ==============================================================================
        $this->checkPageBreak(85);
        $this->drawRect($this->margin, $this->curY, $this->contentW, 76, [248, 250, 252], [203, 213, 225], 0.75);

        $this->drawText($this->margin + 12, $this->curY + 14, "ESTIMATED BASIC SCOPE SUBTOTAL:", 7.5, false, false, [15, 23, 42]);
        $this->drawText($this->margin + 420, $this->curY + 14, "Rs. " . $this->formatINR($rawSubtotal), 8, true, false, [15, 23, 42]);

        $tY = $this->curY + 25;
        if ($discountAmount > 0) {
            $this->drawText($this->margin + 12, $tY, "PROMO DISCOUNT (" . ($quote['appliedCoupon'] ?? '') . "):", 7.5, true, false, [5, 150, 105]);
            $this->drawText($this->margin + 420, $tY, "- Rs. " . $this->formatINR($discountAmount), 7.5, true, false, [5, 150, 105]);
            $tY += 10.5;
        }

        if ($isGST) {
            $this->drawText($this->margin + 12, $tY, "TAXABLE VALUE:", 7, false, false, [71, 85, 105]);
            $this->drawText($this->margin + 420, $tY, "Rs. " . $this->formatINR($taxableSubtotal), 7, false, false, [71, 85, 105]);
            $tY += 10;
            $this->drawText($this->margin + 12, $tY, "CGST (9.0%) + SGST (9.0%):", 7, false, false, [180, 140, 54]);
            $this->drawText($this->margin + 420, $tY, "+ Rs. " . $this->formatINR($gstAmount), 7, true, false, [180, 140, 54]);
            $tY += 11;
        } else {
            $this->drawText($this->margin + 12, $tY, "GST STATUS: Non-GST / Exempted (0%)", 7, false, false, [100, 116, 139]);
            $tY += 11;
        }

        $this->drawLine($this->margin + 10, $tY, $this->margin + $this->contentW - 10, $tY, [203, 213, 225], 1);
        $tY += 13;
        $this->drawText($this->margin + 12, $tY, "FINAL NET PAYABLE TOTAL " . ($isGST ? "(INCL. 18% GST)" : "") . ":", 8.5, true, false, [15, 23, 42]);
        $this->drawText($this->margin + 400, $tY, "Rs. " . $this->formatINR($netPayableTotal), 10, true, false, [15, 23, 42]);

        $this->curY += 84;

        // ==============================================================================
        // 6. MILESTONE PAYMENT SCHEDULE
        // ==============================================================================
        $this->checkPageBreak(95);
        
        $this->drawRect($this->margin, $this->curY, $this->contentW, 14, [30, 41, 59]);
        $this->drawText($this->margin + 6, $this->curY + 10, "MILESTONE PAYMENT STAGE SCHEDULE", 7.5, true, false, [255, 255, 255]);
        $this->curY += 14;

        $stages = [
            ['Stage 1 (15%)', 'Booking Amount & Site Initiation', ($netPayableTotal * 0.15)],
            ['Stage 2 (17%)', '3D Design Approval & Material Selection', ($netPayableTotal * 0.17)],
            ['Stage 3 (18%)', 'POP / Gypsum Ceiling & Electrical Roughing', ($netPayableTotal * 0.18)],
            ['Stage 4 (30%)', 'Kacha Furniture (Carpentry / Framing)', ($netPayableTotal * 0.30)],
            ['Stage 5 (15%)', 'Laminate Pasting, Hardware & Paint Coat', ($netPayableTotal * 0.15)],
            ['Stage 6 (5%)', 'Final Handover, Polish Touchups & Cleaning', ($netPayableTotal * 0.05)]
        ];

        foreach ($stages as $st) {
            $this->drawRect($this->margin, $this->curY, $this->contentW, 11, [255, 255, 255], [226, 232, 240], 0.5);
            $this->drawText($this->margin + 6, $this->curY + 8, $st[0], 6.5, true, false, [15, 23, 42]);
            $this->drawText($this->margin + 90, $this->curY + 8, $st[1], 6.5, false, false, [71, 85, 105]);
            $this->drawText($this->margin + 440, $this->curY + 8, "Rs. " . $this->formatINR($st[2]), 6.5, true, false, [15, 23, 42]);
            $this->curY += 11;
        }

        $this->curY += 10;

        // ==============================================================================
        // 7. GENERAL TERMS & CONDITIONS
        // ==============================================================================
        $this->checkPageBreak(80);
        $this->drawRect($this->margin, $this->curY, $this->contentW, 14, [30, 41, 59]);
        $this->drawText($this->margin + 6, $this->curY + 10, "GENERAL TERMS & CONDITIONS", 7.5, true, false, [255, 255, 255]);
        $this->curY += 14;

        $terms = [
            "1. Validity: This architectural quotation is valid for 30 calendar days from the date of issuance.",
            "2. Variations: Any scope alterations or additional structural joinery requested during execution will be billed separately with prior written approval.",
            "3. Site Readiness: Continuous water, electricity, and unobstructed site access must be facilitated by the client for uninterrupted site progress.",
            "4. Material Specifications: Branded laminates, hardware, and finishes will strictly adhere to the finalized 3D design approval documents."
        ];

        $termLines = [];
        foreach ($terms as $t) {
            $wLines = $this->wrapText($t, $this->contentW - 16, 6.5, false);
            foreach ($wLines as $wl) {
                $termLines[] = $wl;
            }
        }

        $termBoxH = count($termLines) * 9.5 + 10;
        $this->drawRect($this->margin, $this->curY, $this->contentW, $termBoxH, [248, 250, 252], [203, 213, 225], 0.5);

        $ty = $this->curY + 9;
        foreach ($termLines as $tl) {
            $this->drawText($this->margin + 8, $ty, $tl, 6.5, false, false, [71, 85, 105]);
            $ty += 9.5;
        }
        $this->curY += $termBoxH + 12;

        // ==============================================================================
        // 8. SIGNATURES & CLIENT ACCEPTANCE
        // ==============================================================================
        $this->checkPageBreak(55);

        $sigY = $this->curY + 28;
        if ($signatureObj) {
            $this->drawImage($signatureObj, $this->margin + 50, $this->curY, 100, 25);
        }

        $this->drawLine($this->margin + 20, $sigY, $this->margin + 180, $sigY, [15, 23, 42], 1);
        $this->drawText($this->margin + 50, $sigY + 11, "AUTHORIZED SIGNATORY", 7, true, false, [15, 23, 42]);
        $this->drawText($this->margin + 55, $sigY + 20, $studioName, 6.5, false, false, [100, 116, 139]);

        $this->drawLine($this->margin + $this->contentW - 180, $sigY, $this->margin + $this->contentW - 20, $sigY, [15, 23, 42], 1);
        $this->drawText($this->margin + $this->contentW - 145, $sigY + 11, "CLIENT ACCEPTANCE", 7, true, false, [15, 23, 42]);
        $this->drawText($this->margin + $this->contentW - 140, $sigY + 20, $clientName, 6.5, false, false, [100, 116, 139]);

        $this->curY = $sigY + 28;
    }

    /**
     * Compiles complete PDF 1.4 binary data with compressed streams & cross-references.
     */
    public function render() {
        $numPages = count($this->pages);
        
        // Add footer page numbers
        for ($p = 0; $p < $numPages; $p++) {
            $this->currentPage = $p;
            $this->drawLine($this->margin, $this->pageH - 25, $this->pageW - $this->margin, $this->pageH - 25, [203, 213, 225], 0.5);
            $pageStr = "Interior Automate Architectural Proposal | Page " . ($p + 1) . " of " . $numPages;
            $this->drawText($this->margin, $this->pageH - 14, $pageStr, 6.5, false, false, [100, 116, 139]);
        }

        $out = "%PDF-1.4\n";
        $offsets = [];
        
        // 1: Catalog
        $offsets[1] = strlen($out);
        $out .= "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n";

        // 2: Pages root
        $kids = "";
        for ($i = 0; $i < $numPages; $i++) {
            $kids .= (3 + $i * 2) . " 0 R ";
        }
        $offsets[2] = strlen($out);
        $out .= "2 0 obj\n<< /Type /Pages /Kids [" . trim($kids) . "] /Count " . $numPages . " /MediaBox [0 0 " . $this->pageW . " " . $this->pageH . "] >>\nendobj\n";

        // Object ID assignments
        $nextObjId = 3 + $numPages * 2;
        $f1 = $nextObjId++;
        $f2 = $nextObjId++;
        $f3 = $nextObjId++;
        $f4 = $nextObjId++;

        // Assign object IDs to images
        $imageObjIds = [];
        foreach ($this->images as $idx => $img) {
            $imageObjIds[$idx] = $nextObjId++;
        }

        // Build Resource Dictionary
        $xObjectDict = "";
        if (count($imageObjIds) > 0) {
            $xObjectDict = " /XObject << ";
            foreach ($this->images as $idx => $img) {
                $xObjectDict .= $img['name'] . " " . $imageObjIds[$idx] . " 0 R ";
            }
            $xObjectDict .= ">> ";
        }

        $resourceDict = "<< /Font << /F1 " . $f1 . " 0 R /F2 " . $f2 . " 0 R /F3 " . $f3 . " 0 R /F4 " . $f4 . " 0 R >>" . $xObjectDict . ">>";

        // Write Pages & Content Streams
        for ($i = 0; $i < $numPages; $i++) {
            $pageObjId = 3 + $i * 2;
            $contentObjId = 4 + $i * 2;
            $content = $this->pages[$i];
            
            $compressed = function_exists('gzcompress') ? gzcompress($content, 9) : false;

            $offsets[$pageObjId] = strlen($out);
            $out .= $pageObjId . " 0 obj\n<< /Type /Page /Parent 2 0 R /Contents " . $contentObjId . " 0 R /Resources " . $resourceDict . " >>\nendobj\n";

            $offsets[$contentObjId] = strlen($out);
            if ($compressed !== false) {
                $out .= $contentObjId . " 0 obj\n<< /Filter /FlateDecode /Length " . strlen($compressed) . " >>\nstream\n" . $compressed . "\nendstream\nendobj\n";
            } else {
                $out .= $contentObjId . " 0 obj\n<< /Length " . strlen($content) . " >>\nstream\n" . $content . "\nendstream\nendobj\n";
            }
        }

        // Fonts
        $offsets[$f1] = strlen($out);
        $out .= $f1 . " 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n";

        $offsets[$f2] = strlen($out);
        $out .= $f2 . " 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n";

        $offsets[$f3] = strlen($out);
        $out .= $f3 . " 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>\nendobj\n";

        $offsets[$f4] = strlen($out);
        $out .= $f4 . " 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-BoldOblique /Encoding /WinAnsiEncoding >>\nendobj\n";

        // Write Image XObjects
        foreach ($this->images as $idx => $img) {
            $imgObjId = $imageObjIds[$idx];
            $offsets[$imgObjId] = strlen($out);
            $out .= $imgObjId . " 0 obj\n<< /Type /XObject /Subtype /Image /Width " . $img['width'] . " /Height " . $img['height'] . " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " . strlen($img['data']) . " >>\nstream\n" . $img['data'] . "\nendstream\nendobj\n";
        }

        // xref table
        $xrefOffset = strlen($out);
        $totalObjs = $nextObjId - 1;
        $out .= "xref\n0 " . ($totalObjs + 1) . "\n0000000000 65535 f \n";
        for ($i = 1; $i <= $totalObjs; $i++) {
            $out .= sprintf("%010d 00000 n \n", $offsets[$i]);
        }
        $out .= "trailer\n<< /Size " . ($totalObjs + 1) . " /Root 1 0 R >>\nstartxref\n" . $xrefOffset . "\n%%EOF\n";
        return $out;
    }
}
