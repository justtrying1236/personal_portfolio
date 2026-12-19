<?php
declare(strict_types=1);

header('Content-Type: text/html; charset=UTF-8');
header('Referrer-Policy: no-referrer');
header("Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; form-action 'none'; base-uri 'none'");

// PORTFOLIO_URL can override the address when deployed behind a proxy.
$canonicalUrl = static function (string $base, string $host, string $script): string {
    if ($base !== '') {
        return rtrim($base, '/') . '/';
    }

    $host = strtolower($host);
    [$domain, $port] = array_pad(explode(':', $host, 2), 2, null);
    if (!filter_var($domain, FILTER_VALIDATE_DOMAIN, FILTER_FLAG_HOSTNAME)
        || ($port !== null && (!preg_match('/^[0-9]{1,5}$/D', $port) || (int) $port < 1 || (int) $port > 65535))) {
        throw new InvalidArgumentException('Invalid HTTP host');
    }

    $directory = trim(dirname($script), '/.');
    $path = $directory === '' ? '' : implode('/', array_map('rawurlencode', explode('/', $directory))) . '/';
    return 'https://' . $host . '/' . $path;
};

try {
    $url = $canonicalUrl(
        getenv('PORTFOLIO_URL') ?: '',
        $_SERVER['HTTP_HOST'] ?? '',
        $_SERVER['SCRIPT_NAME'] ?? '/index.php',
    );
} catch (InvalidArgumentException) {
    http_response_code(400);
    exit;
}
$image = $url . 'samuel-lehar.png';
$title = 'Samuel Lehar – portfolio studenta informatiky';
$description = 'Jsem Samuel Lehar, student informatiky. Prohlédni si můj první web v PHP, vyzkoušej příkazy v terminálu a zjisti, jak řeším přístupnost.';
$alt = 'Samuel Lehar, student informatiky. Vedle jména je kresba retro počítače se zeleným kurzorem.';
$esc = static function (string $value): string {
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
};
?><!doctype html>
<html lang="cs">
<head>
<meta charset="utf-8">
<link rel="icon" href="favicon.ico" sizes="16x16 32x32 48x48">
<link rel="icon" href="favicon.svg" type="image/svg+xml" sizes="any">
<link rel="apple-touch-icon" href="apple-touch-icon.png" sizes="180x180">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= $esc($title) ?></title>
<meta name="description" content="<?= $esc($description) ?>">
<meta name="author" content="Samuel Lehar">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="<?= $esc($url) ?>">
<meta property="og:type" content="profile">
<meta property="og:locale" content="cs_CZ">
<meta property="og:site_name" content="Samuel Lehar">
<meta property="og:title" content="<?= $esc($title) ?>">
<meta property="og:description" content="<?= $esc($description) ?>">
<meta property="og:url" content="<?= $esc($url) ?>">
<meta property="og:image" content="<?= $esc($image) ?>">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="<?= $esc($alt) ?>">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="<?= $esc($title) ?>">
<meta name="twitter:description" content="<?= $esc($description) ?>">
<meta name="twitter:image" content="<?= $esc($image) ?>">
<meta name="twitter:image:alt" content="<?= $esc($alt) ?>">
<script type="application/ld+json">
<?= json_encode([
    '@context' => 'https://schema.org',
    '@type' => 'ProfilePage',
    'name' => $title,
    'url' => $url,
    'inLanguage' => 'cs',
    'description' => $description,
    'mainEntity' => [
        '@type' => 'Person',
        'name' => 'Samuel Lehar',
        'url' => $url,
        'description' => 'Student informatiky'
    ]
], JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) ?>
</script>
<link rel="stylesheet" href="style.min.css">
<script src="script.min.js" defer></script>
</head>
<body><a class="skip" href="#about">Přeskočit na obsah</a><header id="top" tabindex="-1"><a class="logo" href="#top" aria-label="student@localhost – Domů"><b aria-hidden="true">&gt;_</b><span>student@localhost</span></a><button type="button" id="toggle" aria-expanded="false" aria-controls="navigation">Menu<span aria-hidden="true"></span></button><nav id="navigation" aria-label="Hlavní navigace"><a href="#about">o-mně</a><a href="#projects">projekty</a><a href="#terminal">terminál</a><a href="#reading">čtení</a></nav></header>
<main>
<section id="about" aria-label="O mně" tabindex="-1">
<div><div class="prompt" aria-hidden="true"><i>student</i><em> ~ </em>$ whoami</div>
<h1 lang="en">computer <br>science <br>student</h1>
<p>Jsem Samuel Lehar. Studuju informatiku a zkouším, co zvládnu naprogramovat s pomocí umělé inteligence (AI). Začínám tímhle webem.</p></div>
<a class="machine" href="#cmd" aria-label="Otevřít terminál"><svg viewBox="0 0 180 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" shape-rendering="crispEdges">
<defs>
<pattern id="dots" width="2" height="2" patternUnits="userSpaceOnUse"><path fill="#101b29" d="M0 0h1v1H0zM1 1h1v1H1z"/></pattern>
<pattern id="scan" width="2" height="3" patternUnits="userSpaceOnUse"><path fill="#194138" d="M0 0h2v1H0z"/></pattern>
<pattern id="vent" width="3" height="8" patternUnits="userSpaceOnUse"><path fill="#101b29" d="M0 0h2v8H0z"/></pattern>
<path id="star" d="M0-5h1v4h1v1h3v1H2v1H1v4H0V2h-1V1h-4V0h4v-1h1z"/>
</defs>
<g fill="#79c0ff"><use href="#star" x="22" y="46"/><use href="#star" x="150" y="22"/><path d="M8 80h2v2H8zM161 67h2v2h-2zM46 9h2v2h-2z"/></g>
<g fill="#62dc91"><use href="#star" x="142" y="84"/><path d="M27 21h2v2h-2zM120 5h2v2h-2z"/></g>
<path fill="url(#dots)" d="M6 121h160v10H6zM17 131h129v6H17z" class="pixel-shadow"/>
<g fill="none" stroke="#6986a6" stroke-width="2"><path d="M123 105h31v-3h4v-9h-3v-2h-15v2h-3v5h3v2h22v3h3v9h-4v3h-18v4"/><path d="M39 106H20v-3h-8v3H9v8h4v2h26"/></g>
<g fill="#7793b3" stroke="#0b111b" stroke-width="2" stroke-linejoin="bevel">
<path d="M39 92h80v10H39z"/>
<path d="M37 18h73l21 8v65l-17 6H37z"/>
<path d="M29 99h88l20 4v15l-19 4H29z"/>
</g>
<path fill="#405776" d="M110 20l20 7v63l-20 6zM116 100l20 4v13l-20 4z"/>
<path fill="url(#dots)" d="M111 20l19 7v63l-19 6zM116 100l20 4v13l-20 4z"/>
<path fill="#a9c5e1" d="M38 16h71v2h2v75h-2v2H38v-2h-2V18h2zM29 99h87v21H29z"/>
<path fill="#deedff" d="M38 16h71v2H38v74h-2V18h2zM29 99h87v2H31v18h-2z"/>
<path fill="#748faf" d="M38 92h70V19h3v74h-2v2H38zM31 118h82v-17h3v19H31z"/>
<path fill="#536e8b" d="M44 23h59v2h2v51H42V25h2z"/>
<path fill="#e1edff" d="M42 76l5-6h52l6-46v53H42z"/>
<path fill="#0b1520" d="M49 27h48v2h3v3h1v35h-2v3h-3v1H50v-1h-3v-3h-1V32h1v-3h2z"/>
<path fill="url(#scan)" d="M51 30h44v2h3v34h-3v2H51v-2h-2V32h2z"/>
<g id="screen"><path class="prompt-mark" fill="#80ffac" d="M58 40h4v3h4v3h4v5h-4v3h-4v3h-4v-5h4v-2h3v-3h-3v-2h-4zM73 54h14v4H73z"/>
<path class="heart" fill="#ff91a4" d="M58 42h4v-4h8v4h5v-4h8v4h4v8h-4v4h-4v4h-4v4h-5v-4h-4v-4h-4v-4h-4z"/>
<path class="folder" fill="#79c0ff" d="M58 40h12v4h18v16H58z"/>
<path class="warning" fill="#ffb36b" d="M70 38h6v15h-6zM70 56h6v5h-6z"/>
<path class="lines" fill="#80ffac" d="M56 39h32v3H56zM56 46h22v3H56zM56 53h29v3H56z"/>
</g>
<path fill="#364b68" d="M45 83h8v5h-8zM77 83h25v3H77zM69 105h39v9H69zM39 105h19v9H39z"/>
<path fill="#0c1726" d="M72 107h33v2H72zM95 111h8v2h-8z"/>
<path class="led" fill="#64fa94" d="M46 84h5v3h-5zM42 108h5v3h-5z"/>
<path fill="url(#vent)" d="M114 34h13v13h-13zM114 73h13v12h-13zM119 107h14v7h-14z"/>
<path fill="#526986" d="M24 134l9-12h75l8 13v5H24z"/>
<path fill="#c6def5" d="M24 134l9-13h75l8 14H24zM132 123h3v-3h12v2h3v4h2v6h-3v2h-15v-2h-3v-7h1z"/>
<path fill="#526986" d="M132 125h18v2h-18zM140 120h2v6h-2zM132 131h19v3h-19z"/>
<path fill="#354b66" d="M34 123h4v2h-4z"/><path fill="#354b66" d="M39 123h4v2h-4z"/><path fill="#354b66" d="M44 123h4v2h-4z"/><path fill="#354b66" d="M49 123h4v2h-4z"/><path fill="#354b66" d="M54 123h4v2h-4z"/><path fill="#354b66" d="M59 123h4v2h-4z"/><path fill="#354b66" d="M64 123h4v2h-4z"/><path fill="#354b66" d="M69 123h4v2h-4z"/><path fill="#354b66" d="M74 123h4v2h-4z"/><path fill="#354b66" d="M79 123h4v2h-4z"/><path fill="#354b66" d="M84 123h4v2h-4z"/><path fill="#354b66" d="M89 123h4v2h-4z"/><path fill="#354b66" d="M94 123h4v2h-4z"/><path fill="#354b66" d="M99 123h4v2h-4z"/><path fill="#354b66" d="M32 126h4v2h-4z"/><path fill="#354b66" d="M37 126h4v2h-4z"/><path fill="#354b66" d="M42 126h4v2h-4z"/><path fill="#354b66" d="M47 126h4v2h-4z"/><path fill="#354b66" d="M52 126h4v2h-4z"/><path fill="#354b66" d="M57 126h4v2h-4z"/><path fill="#354b66" d="M62 126h4v2h-4z"/><path fill="#354b66" d="M67 126h4v2h-4z"/><path fill="#354b66" d="M72 126h4v2h-4z"/><path fill="#354b66" d="M77 126h4v2h-4z"/><path fill="#354b66" d="M82 126h4v2h-4z"/><path fill="#354b66" d="M87 126h4v2h-4z"/><path fill="#354b66" d="M92 126h4v2h-4z"/><path fill="#354b66" d="M97 126h4v2h-4z"/><path fill="#354b66" d="M102 126h4v2h-4z"/><path fill="#354b66" d="M30 129h4v2h-4z"/><path fill="#354b66" d="M35 129h4v2h-4z"/><path fill="#354b66" d="M40 129h4v2h-4z"/><path fill="#354b66" d="M45 129h4v2h-4z"/><path fill="#354b66" d="M50 129h4v2h-4z"/><path fill="#354b66" d="M55 129h4v2h-4z"/><path fill="#354b66" d="M60 129h4v2h-4z"/><path fill="#354b66" d="M65 129h4v2h-4z"/><path fill="#354b66" d="M70 129h4v2h-4z"/><path fill="#354b66" d="M75 129h4v2h-4z"/><path fill="#354b66" d="M80 129h4v2h-4z"/><path fill="#354b66" d="M85 129h4v2h-4z"/><path fill="#354b66" d="M90 129h4v2h-4z"/><path fill="#354b66" d="M95 129h4v2h-4z"/><path fill="#354b66" d="M100 129h4v2h-4z"/><path fill="#354b66" d="M105 129h4v2h-4z"/><path fill="#354b66" d="M50 132h39v2H50z"/>
</svg><span>Otevřít terminál <span aria-hidden="true">↵</span></span></a>
</section>
<section id="projects" aria-label="Projekty" tabindex="-1">
<h2><span class="sr">Projekty</span><span aria-hidden="true"><i>student</i><em> ~ </em>$ ls <em>./projekty</em></span></h2>
<details><summary>portfolio/<small>PHP · CSS · JS</small></summary><p>Moje první portfolio se ovládá dvěma způsoby. Odkazy v záhlaví a příkazy v terminálu vedou na stejná místa. Zkus dole napsat <em>whoami</em> a stisknout Enter.</p>
<dl>
<dt>PHP <span lang="en">(PHP: Hypertext Preprocessor)</span></dt><dd>Jazyk, ve kterém server připraví stránku pro prohlížeč.</dd>
<dt>CSS <span lang="en">(Cascading Style Sheets)</span></dt><dd>Pravidla pro vzhled stránky, třeba barvy a velikost písma.</dd>
<dt>JS <span lang="en">(JavaScript)</span></dt><dd>Jazyk, ve kterém jsem napsal reakce na příkazy.</dd>
</dl><p><a class="repo" href="https://github.com/justtrying1236/personal_portfolio">Zdrojový kód na GitHubu ↗</a></p></details>
</section>
<section id="terminal" aria-label="Terminál" tabindex="-1">
<h2><span class="sr">Terminál</span><span aria-hidden="true"><i>student</i><em> ~ </em>$ help</span></h2>
<p id="hint">Terminál je pole pro zadávání příkazů. Napiš třeba „wh“ a stiskni Tab pro doplnění na „whoami“. Enter příkaz spustí, druhý Tab tě posune dál. Šipkami ↑ a ↓ procházíš historii. Příkaz můžeš také vybrat tlačítkem.</p>
<form aria-label="Terminál"><label for="cmd">Příkaz <i aria-hidden="true">$</i></label><div class="entry"><input id="cmd" autocomplete="off" spellcheck="false" autocapitalize="off" aria-describedby="hint" maxlength="80"><button aria-label="Spustit příkaz">↵</button></div></form>
<div class="row"><button>whoami</button><button>ls</button><button>skills</button><button>source</button><button>history</button><button>help</button><button>clear</button></div>
<output aria-live="polite" aria-atomic="true" id="result" for="cmd"></output>
<a class="repo" id="destination" hidden></a>
<noscript><p>Pro příkazy je potřeba JavaScript. K obsahu se dostaneš i odkazy v záhlaví.</p></noscript>
</section>
<section id="reading" aria-labelledby="read-title" tabindex="-1">
<h2 id="read-title"><i aria-hidden="true">$ </i>Nastavení čtení</h2>
<div class="options">
<label>Barvy <select id="theme"><option value="dark">Tmavé</option><option value="light">Světlé</option><option value="contrast">Bílá na černé</option><option value="system">Systémové</option></select></label>
<label><input type="checkbox" id="large">Dvojnásobný text</label>
<label><input type="checkbox" id="space">Větší rozestupy</label>
</div>
<a href="#about">Zpět na úvod</a>
</section>
</main><footer>
<details id="accessibility"><summary>Prohlášení o přístupnosti</summary>
<p>Chci, aby se moje portfolio dalo používat i bez myši, se zvětšeným písmem a se čtečkou obrazovky. Cílím na úroveň AA pravidel WCAG 2.2 a podle možností také na úroveň AAA. Úplnou shodu zatím nemám ověřenou.</p>
<h3>Jak si stránku přizpůsobit</h3>
<p>V nastavení čtení můžeš změnit barvy, zdvojnásobit text a zvětšit rozestupy. Stránka respektuje systémovou volbu omezení pohybu. Všechny části portfolia jsou dostupné i bez psaní příkazů.</p>
<p>Na telefonu otevři nabídku tlačítkem Menu. Klávesou Escape ji zavřeš. V terminálu doplní Tab začátek příkazu. Dalším stisknutím přejdeš dál. Shift + Tab tě vždy vrátí na předchozí prvek.</p>
<h3>Výsledky kontroly</h3>
<p>Kontrola z <time datetime="2026-12-19">19. prosince 2026</time> zahrnovala zdrojový kód, kontrast barev a jednotkové testy příkazů. V původním tmavém motivu je nejnižší vypočtený kontrast textu vůči pozadí 7,90 ku 1.</p>
<h3>Co zbývá vyzkoušet</h3>
<p>Na skutečných zařízeních ještě potřebuji ověřit čtení zpráv terminálu, ovládání klávesnicí, viditelnost zaměření a rozložení při velkém zvětšení. Toto prohlášení se vztahuje na obsah portfolia.</p>
<a href="#reading">Nastavení čtení</a>
</details><details id="privacy"><summary>Soukromí a cookies</summary><p>Portfolio nepoužívá vlastní cookies, analytiku ani reklamu. Posledních 20 platných příkazů zůstává v paměti této stránky. Stránka je nikam neodesílá a po obnovení je neuchovává.</p></details><a href="#top">↑ nahoru</a></footer>
</body></html>
