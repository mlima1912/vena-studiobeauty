<?php
// Configuração do administrador. Para trocar a senha, peça para gerar um novo ADMIN_HASH
// (sha256 de SALT + senha) ou substitua os dois valores abaixo.
define('ADMIN_USER', 'admin');
define('SALT', 'a73227291c0f3a9ba666ac57f472556b');
define('ADMIN_HASH', '2b37927363218f2b8e771ed3e5e5fb5a0aca0bfd84523e4741e9ecd77e973158');

// Depoimentos: false = ficam pendentes até o administrador aprovar (recomendado); true = aparecem no site na hora.
define('DEP_AUTO_APROVAR', false);
