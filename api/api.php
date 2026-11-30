<?php
// API da galeria: grava as fotos na pasta img/galeria e mantém o galeria.json atualizado.
require __DIR__ . '/config.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

define('RAIZ', dirname(__DIR__));
define('GAL', RAIZ . '/img/galeria');
define('IDX', GAL . '/galeria.json');
define('DADOS', __DIR__ . '/dados');

function resp($c, $d) { http_response_code($c); echo json_encode($d, JSON_UNESCAPED_UNICODE); exit; }

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') resp(405, ['erro' => 'Método não permitido.']);
$raw = (string) file_get_contents('php://input');
if (strlen($raw) > 8000000) resp(413, ['erro' => 'Arquivo muito grande.']);
$in = json_decode($raw, true);
if (!is_array($in)) $in = [];
$acao = isset($_GET['acao']) ? (string) $_GET['acao'] : '';

/* ---------- acesso do administrador ---------- */
define('ACESSO', DADOS . '/acesso.json');
// Enquanto não existir dados/acesso.json, vale o login PROVISÓRIO (config.php) e o sistema exige a troca no primeiro acesso.
function carregar_acesso() {
  if (is_file(ACESSO)) {
    $a = json_decode((string) file_get_contents(ACESSO), true);
    if (is_array($a) && !empty($a['usuario']) && !empty($a['hash'])) return array($a['usuario'], $a['hash'], false);
  }
  return array(ADMIN_USER, ADMIN_HASH, true);
}
$ACC = carregar_acesso();
function chave() { global $ACC; return SALT . $ACC[1]; }
function b64u($s) { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }
function criar_token($prov) {
  $p = b64u(json_encode(array('p' => $prov ? 1 : 0, 'exp' => time() + 8 * 3600)));
  return $p . '.' . hash_hmac('sha256', $p, chave());
}
function token_dados($t) {
  if (!is_string($t) || substr_count($t, '.') !== 1) return false;
  list($p, $s) = explode('.', $t);
  if (!hash_equals(hash_hmac('sha256', $p, chave()), $s)) return false;
  $d = json_decode(base64_decode(strtr($p, '-_', '+/')), true);
  return (is_array($d) && isset($d['exp']) && $d['exp'] > time()) ? $d : false;
}
function senha_confere($senha) {
  global $ACC;
  if ($ACC[2]) return hash_equals(ADMIN_HASH, hash('sha256', SALT . $senha));
  return password_verify($senha, $ACC[1]);
}

if ($acao === 'login') {
  if (!is_dir(DADOS)) @mkdir(DADOS, 0755, true);
  $tf = DADOS . '/t-' . md5(isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : 'x') . '.json';
  $t = is_file($tf) ? json_decode((string) file_get_contents($tf), true) : null;
  if (!is_array($t)) $t = array('n' => 0, 'ate' => 0);
  if ($t['ate'] > time()) resp(429, array('erro' => 'Muitas tentativas. Aguarde um minuto.'));
  $u = strtolower(trim((string) (isset($in['usuario']) ? $in['usuario'] : '')));
  $okU = hash_equals(strtolower($ACC[0]), $u);
  $okS = senha_confere((string) (isset($in['senha']) ? $in['senha'] : ''));
  if ($okU && $okS) { @unlink($tf); resp(200, array('token' => criar_token($ACC[2]), 'trocar' => $ACC[2])); }
  $t['n']++;
  if ($t['n'] >= 5) { $t['ate'] = time() + 60; $t['n'] = 0; }
  @file_put_contents($tf, json_encode($t), LOCK_EX);
  resp(401, array('erro' => 'Usuário ou senha incorretos.'));
}

/* ---------- depoimentos (salvos em api/dados/depoimentos.json) ---------- */
function dep_ler() {
  $f = DADOS . '/depoimentos.json';
  $d = is_file($f) ? json_decode((string) file_get_contents($f), true) : null;
  return (is_array($d) && isset($d['itens']) && is_array($d['itens'])) ? $d : array('prox' => 1, 'itens' => array());
}
function dep_lock($fn) {
  if (!is_dir(DADOS)) @mkdir(DADOS, 0755, true);
  $h = @fopen(DADOS . '/.lock', 'c');
  if (!$h) throw new Exception('Sem permissão para gravar na pasta api/dados. Ajuste a permissão para 755 ou 775.');
  flock($h, LOCK_EX);
  try { return $fn(); } finally { flock($h, LOCK_UN); fclose($h); }
}
function dep_salvar($d) {
  $f = DADOS . '/depoimentos.json'; $tmp = $f . '.tmp';
  if (@file_put_contents($tmp, json_encode($d, JSON_UNESCAPED_UNICODE), LOCK_EX) === false) throw new Exception('Sem permissão para gravar na pasta api/dados. Ajuste a permissão para 755 ou 775.');
  rename($tmp, $f);
}
function limpar($s, $max) {
  $s = trim(preg_replace('/[\x00-\x1F\x7F]+/', ' ', (string) $s));
  return function_exists('mb_substr') ? mb_substr($s, 0, $max, 'UTF-8') : substr($s, 0, $max);
}
function tam($s) { return function_exists('mb_strlen') ? mb_strlen($s, 'UTF-8') : strlen($s); }

if ($acao === 'depoimentos') { // lista pública: somente os aprovados
  try {
    $d = dep_ler(); $out = array();
    foreach ($d['itens'] as $i) if (!empty($i['ok'])) $out[] = array('nome' => $i['nome'], 'servico' => $i['servico'], 'nota' => (int) $i['nota'], 'texto' => $i['texto']);
    resp(200, array('itens' => array_slice(array_reverse($out), 0, 50)));
  } catch (Exception $e) { resp(200, array('itens' => array())); }
}
if ($acao === 'depoimento') { // envio de um novo depoimento por qualquer visitante
  try {
    if (!empty($in['site'])) resp(200, array('ok' => true)); // campo-isca anti-robô
    $nome = limpar(isset($in['nome']) ? $in['nome'] : '', 60);
    $serv = limpar(isset($in['servico']) ? $in['servico'] : '', 40);
    $texto = limpar(isset($in['texto']) ? $in['texto'] : '', 300);
    $nota = (int) (isset($in['nota']) ? $in['nota'] : 0);
    if ($nota < 1 || $nota > 5) throw new Exception('Escolha a sua nota de 1 a 5 estrelas.');
    if (tam($nome) < 2 || $serv === '' || tam($texto) < 10) throw new Exception('Preencha seu nome, o serviço e escreva seu depoimento (mín. 10 caracteres).');
    if (!is_dir(DADOS)) @mkdir(DADOS, 0755, true);
    $tf = DADOS . '/d-' . md5(isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : 'x') . '.json';
    $ts = is_file($tf) ? json_decode((string) file_get_contents($tf), true) : array();
    if (!is_array($ts)) $ts = array();
    $limite = time() - 3600;
    $ts = array_values(array_filter($ts, function ($x) use ($limite) { return $x > $limite; }));
    if (count($ts) >= 3) throw new Exception('Você já enviou alguns depoimentos agora há pouco. Tente novamente mais tarde.');
    $pub = dep_lock(function () use ($nome, $serv, $texto, $nota) {
      $d = dep_ler();
      if (count($d['itens']) >= 1000) throw new Exception('Limite de depoimentos atingido.');
      $auto = defined('DEP_AUTO_APROVAR') && DEP_AUTO_APROVAR;
      $d['itens'][] = array('id' => max(1, (int) $d['prox']), 'nome' => $nome, 'servico' => $serv, 'nota' => $nota, 'texto' => $texto, 'data' => date('Y-m-d H:i'), 'ok' => $auto);
      $d['prox'] = max(1, (int) $d['prox']) + 1; dep_salvar($d); return $auto;
    });
    $ts[] = time(); @file_put_contents($tf, json_encode($ts), LOCK_EX);
    resp(201, array('ok' => true, 'publicado' => $pub));
  } catch (Exception $e) { resp(400, array('erro' => $e->getMessage())); }
}

$TK = token_dados(isset($in['token']) ? $in['token'] : '');
if (!$TK) resp(401, array('erro' => 'Sessão expirada. Entre novamente.'));

if ($acao === 'acesso') { // define o novo login e senha (obrigatório no primeiro acesso)
  $u = trim((string) (isset($in['usuario']) ? $in['usuario'] : ''));
  $s = (string) (isset($in['senha']) ? $in['senha'] : '');
  if (!preg_match('/^[A-Za-z0-9._@-]{3,40}$/', $u)) resp(400, array('erro' => 'Usuário: use de 3 a 40 letras, números, ponto, hífen ou @.'));
  if (strlen($s) < 8) resp(400, array('erro' => 'A senha precisa ter pelo menos 8 caracteres.'));
  if (hash_equals(ADMIN_HASH, hash('sha256', SALT . $s))) resp(400, array('erro' => 'Escolha uma senha diferente da provisória.'));
  if (!is_dir(DADOS)) @mkdir(DADOS, 0755, true);
  $tmp = ACESSO . '.tmp';
  if (@file_put_contents($tmp, json_encode(array('usuario' => $u, 'hash' => password_hash($s, PASSWORD_DEFAULT))), LOCK_EX) === false) resp(500, array('erro' => 'Sem permissão para gravar na pasta dados. Ajuste a permissão para 755 ou 775.'));
  @chmod($tmp, 0600); rename($tmp, ACESSO);
  $ACC = carregar_acesso();
  resp(200, array('token' => criar_token(false)));
}

if (!empty($TK['p'])) resp(403, array('erro' => 'Defina seu novo login e senha antes de continuar.'));

/* ---------- galeria ---------- */
function com_lock($f) {
  if (!is_dir(GAL)) @mkdir(GAL, 0755, true);
  if (!is_writable(GAL)) throw new Exception('Sem permissão para gravar na pasta img/galeria. Ajuste a permissão da pasta para 755 ou 775.');
  $h = fopen(GAL . '/.lock', 'c');
  flock($h, LOCK_EX);
  try { return $f(); } finally { flock($h, LOCK_UN); fclose($h); }
}
function ler() {
  $d = is_file(IDX) ? json_decode((string) file_get_contents(IDX), true) : null;
  return (is_array($d) && isset($d['fotos']) && is_array($d['fotos'])) ? $d : ['prox' => 1, 'fotos' => []];
}
function salvar_idx($d) {
  $tmp = IDX . '.tmp';
  file_put_contents($tmp, json_encode($d, JSON_UNESCAPED_UNICODE), LOCK_EX);
  rename($tmp, IDX);
}
function gravar_arq($nome, $bin) {
  $tmp = GAL . '/' . $nome . '.tmp';
  file_put_contents($tmp, $bin, LOCK_EX);
  rename($tmp, GAL . '/' . $nome);
}
function apagar_arq($src) {
  $n = basename((string) $src);
  if (preg_match('/^foto-\d+\.(jpg|png|webp)$/', $n) && is_file(GAL . '/' . $n)) @unlink(GAL . '/' . $n);
}
function ler_img($s) {
  if (!is_string($s) || !preg_match('#^data:image/(jpeg|png|webp);base64,#', $s)) throw new Exception('Formato de imagem inválido.');
  $bin = base64_decode(substr($s, strpos($s, ',') + 1), true);
  if ($bin === false || strlen($bin) < 100 || strlen($bin) > 4 * 1024 * 1024) throw new Exception('Imagem inválida ou maior que 4 MB.');
  $info = @getimagesizefromstring($bin);
  $ext = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
  if (!$info || !isset($ext[$info['mime']])) throw new Exception('O arquivo não é uma imagem válida.');
  return [$ext[$info['mime']], $bin];
}
function agora() { return (int) round(microtime(true) * 1000); }
function achar($d, $id) { foreach ($d['fotos'] as $i => $f) if ((int) $f['id'] === $id) return $i; return -1; }

try {
  if ($acao === 'adicionar') {
    list($ext, $bin) = ler_img($in['imagem'] ?? null);
    $id = com_lock(function () use ($ext, $bin) {
      $d = ler(); $id = max(1, (int) $d['prox']); $nome = "foto-$id.$ext";
      gravar_arq($nome, $bin);
      $d['fotos'][] = ['id' => $id, 'src' => "img/galeria/$nome", 'v' => agora()];
      $d['prox'] = $id + 1; salvar_idx($d); return $id;
    });
    resp(201, ['id' => $id]);
  }
  if ($acao === 'trocar') {
    list($ext, $bin) = ler_img($in['imagem'] ?? null); $id = (int) ($in['id'] ?? 0);
    $ok = com_lock(function () use ($ext, $bin, $id) {
      $d = ler(); $i = achar($d, $id); if ($i < 0) return false;
      apagar_arq($d['fotos'][$i]['src']);
      $nome = "foto-$id.$ext"; gravar_arq($nome, $bin);
      $d['fotos'][$i]['src'] = "img/galeria/$nome"; $d['fotos'][$i]['v'] = agora();
      salvar_idx($d); return true;
    });
    $ok ? resp(200, ['ok' => true]) : resp(404, ['erro' => 'Foto não encontrada.']);
  }
  if ($acao === 'apagar') {
    $id = (int) ($in['id'] ?? 0);
    $ok = com_lock(function () use ($id) {
      $d = ler(); $i = achar($d, $id); if ($i < 0) return false;
      apagar_arq($d['fotos'][$i]['src']);
      array_splice($d['fotos'], $i, 1); salvar_idx($d); return true;
    });
    $ok ? resp(200, ['ok' => true]) : resp(404, ['erro' => 'Foto não encontrada.']);
  }
  if ($acao === 'restaurar') {
    com_lock(function () {
      $d = ler();
      foreach ($d['fotos'] as $f) apagar_arq($f['src']);
      $orig = RAIZ . '/img/eye.jpg'; $bin = is_file($orig) ? file_get_contents($orig) : '';
      $d['fotos'] = [];
      for ($k = 0; $k < 3 && $bin !== ''; $k++) {
        $id = max(1, (int) $d['prox']); $nome = "foto-$id.jpg"; gravar_arq($nome, $bin);
        $d['fotos'][] = ['id' => $id, 'src' => "img/galeria/$nome", 'v' => agora() + $k]; $d['prox'] = $id + 1;
      }
      salvar_idx($d);
    });
    resp(200, ['ok' => true]);
  }
  if ($acao === 'dep_lista') {
    $d = dep_ler(); $out = array();
    foreach (array_reverse($d['itens']) as $i) $out[] = $i;
    resp(200, array('itens' => $out));
  }
  if ($acao === 'dep_aprovar' || $acao === 'dep_apagar') {
    $id = (int) (isset($in['id']) ? $in['id'] : 0); $ap = ($acao === 'dep_aprovar');
    $ok = dep_lock(function () use ($id, $ap) {
      $d = dep_ler();
      foreach ($d['itens'] as $k => $i) {
        if ((int) $i['id'] === $id) {
          if ($ap) $d['itens'][$k]['ok'] = true; else array_splice($d['itens'], $k, 1);
          dep_salvar($d); return true;
        }
      }
      return false;
    });
    $ok ? resp(200, array('ok' => true)) : resp(404, array('erro' => 'Depoimento não encontrado.'));
  }
  resp(404, ['erro' => 'Ação não encontrada.']);
} catch (Exception $e) {
  resp(400, ['erro' => $e->getMessage()]);
}
