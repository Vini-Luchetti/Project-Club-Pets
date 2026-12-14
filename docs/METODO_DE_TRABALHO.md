# Clube do Corvo — Método de trabalho e desenvolvimento

## Repositório

- Repositório: https://github.com/Vini-Luchetti/Project-Club-Pets
- Branch padrão: `main`
- Branch de integração: `develop`
- Branches de funcionalidade: `feature/nome-da-funcionalidade`
- Primeira branch de trabalho: `feature/project-foundation`

## Significado das branches

- `main`: versão estável, protegida. Não desenvolver diretamente nela.
- `develop`: integração das funcionalidades concluídas e testadas.
- `feature/*`: área isolada para desenvolver uma entrega específica. Ao terminar, abrir Pull Request para `develop`.

## Fluxo de cada entrega

1. Registrar objetivo e critérios de aceite.
2. Criar/usar uma branch `feature/*` a partir de `develop`.
3. Implementar em escopo pequeno.
4. Testar localmente e revisar segurança/acessibilidade/responsividade aplicáveis.
5. Registrar alterações e limitações.
6. Abrir Pull Request para `develop`.
7. Revisar e aprovar a integração.
8. Homologar em ambiente separado.
9. Publicar em `main` somente após aprovação explícita e backup.

## Ambientes

- **Produção:** site atualmente publicado na HostGator. Não alterar durante a fase inicial.
- **Desenvolvimento:** arquivos e testes locais.
- **Homologação:** ambiente separado para validar a versão integrada antes de publicar.

## Regras de segurança operacional

- Nunca commitar senhas, tokens, chaves privadas, arquivos de credenciais ou dados pessoais.
- Não inserir segredos Firebase no frontend. Configuração pública do Firebase não substitui regras de segurança.
- Regras de segurança e validações críticas devem ser testadas no backend.
- Não executar migração de dados sem backup verificável e plano de reversão.
- Não apagar nem sobrescrever arquivos de produção durante o desenvolvimento.
- Toda alteração deve informar arquivos afetados, motivo, testes realizados e riscos conhecidos.

## Baseline inicial — 14/12/2026

Foram recebidos:
- `sitemap.zip`, contendo 49 entradas: páginas HTML, CSS, JavaScript, imagens, vídeos, sitemap e README.
- Repositório GitHub `Vini-Luchetti/Project-Club-Pets`, branch `main`.

Auditoria comparativa concluída em 14/12/2026: o ZIP contém 47 arquivos e a árvore `main` contém 50 arquivos. Há 43 caminhos em comum; 39 foram confirmados idênticos pelo hash Git e 4 apresentam conteúdo diferente (`README.md`, `caldeirao.html`, `video.html` e `img/pingo.png`). Os caminhos exclusivos do ZIP são `Screenshot_3.png`, `img/doca.png`, `img/filomena.png` e `img/rui.png`. Os caminhos exclusivos do GitHub são `.cpanel.yml`, `Geral_Zona/princess.html`, `Geral_Zona/princess2.html`, `Geral_Zona/nomes e descrições.txt`, `anima/fogoazul.mp4`, `img/Doca.png` e `img/Rui.png`. Diferenças de maiúsculas/minúsculas em nomes de arquivos devem ser tratadas como diferenças reais, especialmente em hospedagem Linux.

A auditoria funcional inicial também encontrou referências locais ausentes no ZIP: `home.html` aponta para `img/stela.png`, mas o arquivo disponível é `img/Stela.png`; `pagina3.html` referencia `img/seu_pet.png`; `pagina4.html` referencia `img/luna.png` e `img/misterio.png`. Essas referências precisam ser corrigidas ou os arquivos correspondentes recuperados antes de uma publicação. O fluxo de login também contém chamadas a `fazerLogin()` nas páginas internas, mas essa função não foi localizada nos arquivos JavaScript/HTML examinados.

A comparação detalhada está em `docs/AUDITORIA_BASELINE_2026-12-14.md`.

## Primeira etapa — Fundação

1. Concluir inventário e comparação entre ZIP e `main`.
2. Atualizar documentação do projeto sem alterar a aplicação pública.
3. Definir modelo de dados de criaturas, guardiões, carteira, inventário e histórico.
4. Definir estratégia de autenticação/recuperação e ambiente Firebase.
5. Preparar ambiente de homologação.
6. Só então iniciar a primeira funcionalidade vertical: identidade do guardião + persistência segura.

## Critério de conclusão de uma entrega

Uma entrega só é considerada concluída quando:
- o comportamento esperado está documentado;
- os testes básicos passaram;
- não há segredo no código;
- dados existentes foram preservados;
- a versão está disponível para revisão;
- o responsável pelo projeto aprovou a entrega.
