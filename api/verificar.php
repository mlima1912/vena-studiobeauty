<?php
// Diagnóstico do administrador: abra  seusite.com.br/api/verificar.php  no navegador. Pode apagar depois de usar.
header('Content-Type: text/html; charset=utf-8');
$raiz = dirname(__DIR__);
function ok($b) { return $b ? '<b style="color:#2a7a3b">OK</b>' : '<b style="color:#b3261e">PROBLEMA</b>'; }
$linhas = [];
$linhas[] = ['PHP 7.0 ou mais novo (versão ' . PHP_VERSION . ')', version_compare(PHP_VERSION, '7.0.0', '>='), 'Peça à hospedagem para ativar uma versão mais nova do PHP.'];
$linhas[] = ['Arquivo api/config.php existe', is_file(__DIR__ . '/config.php'), 'Envie o arquivo config.php para a pasta api.'];
$linhas[] = ['Arquivo api/api.php existe', is_file(__DIR__ . '/api.php'), 'Envie o arquivo api.php para a pasta api.'];
$linhas[] = ['Extensão JSON do PHP', function_exists('json_encode'), 'Ative a extensão json no painel da hospedagem.'];
$linhas[] = ['Pasta img/galeria existe', is_dir($raiz . '/img/galeria'), 'Envie a pasta img/galeria.'];
$linhas[] = ['Pasta img/galeria com permissão de escrita', is_writable($raiz . '/img/galeria'), 'Mude a permissão da pasta img/galeria para 755 (ou 775).'];
$linhas[] = ['Arquivo img/galeria/galeria.json existe', is_file($raiz . '/img/galeria/galeria.json'), 'Envie o arquivo galeria.json (fica em img/galeria).'];
$linhas[] = ['Pasta api/dados com permissão de escrita', is_writable(__DIR__ . '/dados'), 'Mude a permissão da pasta api/dados para 755 (ou 775).'];
$linhas[] = ['Sem arquivos antigos (script.js e style.css soltos na raiz do site)', !is_file($raiz . '/script.js') && !is_file($raiz . '/style.css'), 'Apague script.js e style.css da raiz: são da versão antiga. O site novo usa js/script.js e css/style.css.'];
$linhas[] = ['Página principal usa js/script.js (versão nova)', is_file($raiz . '/index.html') && strpos((string) file_get_contents($raiz . '/index.html'), 'js/script.js') !== false, 'O index.html do servidor é antigo. Envie o index.html novo por cima.'];
$bom = true; foreach ($linhas as $l) if (!$l[1]) $bom = false;
$acc = is_file(__DIR__ . '/dados/acesso.json');
?><!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Diagnóstico do administrador</title>
<body style="font-family:system-ui,sans-serif;max-width:680px;margin:30px auto;padding:0 18px;line-height:1.6;color:#1f3028">
<h1 style="font-size:24px">Diagnóstico do administrador</h1>
<p><?= $bom ? '<b style="color:#2a7a3b">Tudo certo.</b> O acesso do administrador deve funcionar.' : '<b style="color:#b3261e">Encontramos problemas.</b> Corrija os itens marcados abaixo.' ?></p>
<table cellpadding="8" style="border-collapse:collapse;width:100%">
<?php foreach ($linhas as $l): ?><tr style="border-bottom:1px solid #ddd"><td><?= htmlspecialchars($l[0]) ?></td><td><?= ok($l[1]) ?></td></tr>
<?php if (!$l[1]): ?><tr><td colspan="2" style="color:#b3261e;font-size:14px">→ <?= htmlspecialchars($l[2]) ?></td></tr><?php endif; endforeach; ?>
</table>
<p>Acesso do administrador: <?= $acc ? 'já foi criado um login próprio (o provisório não vale mais).' : 'ainda vale o login provisório; o site vai pedir para criar um novo no primeiro acesso.' ?></p>
<p><a href="../#admin">Abrir o acesso do administrador</a></p>
</body></html>
