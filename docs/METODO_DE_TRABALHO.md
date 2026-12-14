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

Observação de consistência: o README do ZIP e o README do GitHub não são idênticos. O README do GitHub descreve uma estrutura de diretórios que não corresponde integralmente aos arquivos de raiz observados no ZIP. A comparação completa dos arquivos e dos respectivos conteúdos deve ser concluída antes de definir qual cópia é a referência final de cada arquivo.

Arquivos centrais inspecionados no GitHub: `README.md`, `index.html`, `home.html`, `script.js`, `caldeirao.html`, `style.css`.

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
