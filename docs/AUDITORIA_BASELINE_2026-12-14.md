# Clube do Corvo — Auditoria de baseline (14/12/2026)

## Escopo

Comparação do ZIP `sitemap.zip` (cópia baixada do site publicado, segundo informação do responsável) com a árvore completa da branch `main` do repositório `Vini-Luchetti/Project-Club-Pets`.

## Inventário

| Item | ZIP | GitHub main |
|---|---:|---:|
| Arquivos | 47 | 50 |
| Caminhos em comum | 43 | 43 |
| Conteúdos confirmados idênticos por hash Git | 39 | 39 |
| Conteúdos diferentes | 4 | 4 |
| Exclusivos | 4 | 7 |

### Exclusivos do ZIP

- `Screenshot_3.png`
- `img/doca.png`
- `img/filomena.png`
- `img/rui.png`

### Exclusivos do GitHub

- `.cpanel.yml` (vazio)
- `Geral_Zona/princess.html` (renomeado nesta etapa)
- `Geral_Zona/princess2.html` (renomeado nesta etapa)
- `Geral_Zona/nomes e descrições.txt`
- `anima/fogoazul.mp4`
- `img/Doca.png`
- `img/Rui.png`

### Arquivos em comum com conteúdo diferente

- `README.md`
- `caldeirao.html`
- `video.html`
- `img/pingo.png`

A divergência de nomes como `img/doca.png` e `img/Doca.png` (e `img/rui.png` / `img/Rui.png`) deve ser tratada como diferença real: o sistema de arquivos da hospedagem pode distinguir maiúsculas de minúsculas.

## Referências locais ausentes no ZIP

A verificação estática das referências `src` e `href` em HTML identificou:

| Página | Referência | Situação observada |
|---|---|---|
| `home.html` | `img/stela.png` | ZIP contém `img/Stela.png` (diferença de caixa) |
| `pagina3.html` | `img/seu_pet.png` | Arquivo não localizado no ZIP |
| `pagina4.html` | `img/luna.png` | Arquivo não localizado no ZIP |
| `pagina4.html` | `img/misterio.png` | Arquivo não localizado no ZIP |

Não corrigir por suposição: confirmar se os arquivos devem ser recuperados, renomeados ou se as referências devem apontar para outros recursos existentes.

## Verificação inicial de JavaScript

As páginas internas `home.html`, `pagina2.html`, `pagina3.html`, `pagina4.html` e `video.html` possuem chamadas de interface a `fazerLogin()`. A função não foi encontrada nos scripts examinados no ZIP. O fluxo de login parece incompleto e precisa ser especificado antes de ser reconstruído.

O `script.js` atual mantém saldo e nome em `localStorage`; a adoção desconta uma pena e abre um modal, mas a implementação observada não registra um inventário persistente de criaturas adotadas. A recarga adiciona penas localmente. Esses comportamentos são protótipos locais, não um sistema de conta ou economia confiável para múltiplos dispositivos.

## Consequências para o desenvolvimento

1. Não copiar o ZIP integralmente sobre o GitHub nem o GitHub integralmente sobre o ZIP.
2. Preservar ambos como fontes históricas até decidir arquivo a arquivo.
3. Considerar o ZIP como fotografia da publicação informada, e o GitHub como histórico de desenvolvimento.
4. Antes da próxima publicação, montar uma versão de homologação que resolva referências ausentes e valide todos os caminhos em ambiente Linux.
5. Preservar as artes, vídeos, textos e páginas exclusivas de cada fonte até decisão expressa sobre seu destino.
6. Não migrar o saldo local existente automaticamente para uma futura economia online sem política de migração e validação.

## Limitações desta auditoria

É uma análise estática de arquivos e caminhos. Não substitui teste visual em navegador, validação dos vídeos, teste em hospedagem Linux, revisão de segurança ou confirmação de quais arquivos estavam efetivamente servidos em produção no momento do ZIP.
