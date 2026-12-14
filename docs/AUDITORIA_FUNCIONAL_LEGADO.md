# Clube do Corvo — Auditoria funcional estática da versão legada

**Data:** 14/12/2026  
**Base examinada:** branch `main` do repositório `Vini-Luchetti/Project-Club-Pets`.  
**Natureza:** leitura estática de HTML, CSS e JavaScript; não é teste em navegador nem validação da versão publicada.

## 1. Mapa funcional encontrado

| Área | Arquivos | Comportamento observado |
|---|---|---|
| Ritual de entrada | `index.html` | Quiz simples de boas-vindas; grava nome em `localStorage` e encaminha para home |
| Catálogo | `home.html`, `pagina2.html`, `pagina3.html`, `pagina4.html` | Cards de criaturas e botões de adoção |
| Caldeirão | `caldeirao.html` | Seletores de criatura base, cor, poder e acessório; gera prompt para IA de imagem |
| Contato | `contato.html` | Formulário visual e animação de corvo; mensagem final é exibida por alert |
| Cinemateca | `video.html` | Vídeos MP4 locais com controles HTML |
| Estado do protótipo | `script.js` + `localStorage` | Saldo de penas e nome guardados somente no navegador |

## 2. Achados que afetam a experiência

### 2.1 Conta e identidade

- O ritual inicial guarda apenas `nomeDoPet` em `localStorage`.
- As páginas do catálogo exibem modal com nome e senha e chamam `fazerLogin()`.
- A função `fazerLogin()` não aparece no `script.js` nem nos trechos HTML examinados.
- Portanto, o modal de login não corresponde a uma autenticação funcional no código analisado.
- O nome e o saldo ficam vinculados ao navegador/dispositivo, não a uma identidade recuperável em outro aparelho.

**Direção para a nova versão:** identidade persistente por conta/ID opaca e mecanismo seguro de recuperação, sem senha escolhida pela criança se o fluxo aprovado continuar sendo acesso simplificado. O e-mail de recuperação deve ser privado e não aparecer no perfil público.

### 2.2 Adoção e coleção

- `adotarPet(nome, imagem)` desconta uma pena e abre um modal.
- O parâmetro de imagem não é usado para registrar ou mostrar uma criatura adotada.
- Não há gravação de inventário/coleção no código examinado.
- Vários cards chamam a mesma função com nomes inconsistentes ou repetidos. Em `home.html`, por exemplo, Frostbite chama adoção de `Sombra` com imagem de Nando; Pingo chama adoção de Edgar; Stela e Kira também reutilizam o nome `Sombra` e a imagem de Nando.
- Em outras páginas, os nomes transmitidos aos botões não correspondem necessariamente ao título do card.

**Direção para a nova versão:** cada card deve apontar para um ID de criatura do catálogo. A adoção cria uma instância de criatura pertencente ao guardião e registra o custo em operação transacional. A coleção deve persistir após sair, atualizar ou trocar de dispositivo.

### 2.3 Economia e recompensas

- O protótipo começa com 20 penas na primeira visita.
- O saldo é guardado em `localStorage`.
- O baú executa `penas += 10` sem condição, limite ou validação.
- Não existe histórico de transações, missão, quiz premiado ou controle de repetição no código atual.

**Direção para a nova versão:** saldo e recompensas calculados no servidor, livro de lançamentos, idempotência e limites temporais. O navegador nunca deve poder conceder moeda diretamente.

### 2.4 Caldeirão

O Caldeirão atual já tem uma base criativa útil:
- 12 opções de criatura-base;
- 12 opções de cor;
- 12 opções de poder;
- 12 opções de acessório;
- texto final montado por template;
- efeito visual de glitch;
- cópia do prompt limpo para uso em gerador externo.

Limitação importante: a função gera um prompt textual e o copia. Não cria, registra, possui ou salva uma criatura no jogo. Não há IA integrada nem validação de resultado.

**Direção para a nova versão:** preservar a experiência de escolhas como inspiração. Evoluir para três modalidades independentes (Alquimia, União de Criaturas e Laboratório Experimental), com combinações e resultados controlados pelo catálogo/regras do jogo. A IA pode sugerir conceito ou arte, mas nunca conceder por conta própria raridade, atributos ou propriedade.

### 2.5 Contato

- A página solicita e-mail, assunto e mensagem.
- A função `enviarCorvo()` anima o corvo, mostra um alerta e limpa os campos.
- Não foi encontrada integração de envio, endpoint ou serviço de mensagens.

**Direção para a nova versão:** decidir se a área será contato real com serviço protegido, canal de suporte do responsável ou se deve ser removida do produto infantil. Não solicitar dados pessoais desnecessários da criança.

### 2.6 Cinemateca

- `video.html` apresenta duas grades iguais com os mesmos três vídeos, repetidos.
- A página usa vídeos locais em `anima/` e capas em `img/`.
- A duplicação parece conteúdo repetido, não uma segunda categoria.

**Direção para a nova versão:** catálogo único de vídeos com metadados; preservar arquivos existentes até validar mídia, tamanho e direitos de uso.

## 3. Conteúdo criativo a preservar como matéria-prima

- O catálogo contém criaturas com nomes, descrições e artes próprias.
- O arquivo `Geral_Zona/nomes e descrições.txt` reúne uma lista de conceitos e descrições que pode alimentar o catálogo oficial após revisão.
- O Caldeirão contém vocabulário de criaturas, cores, poderes e acessórios.
- A estética sombria/fofa, a linguagem de ritual, penas de cristal, baú, cinemateca e guardião são elementos reconhecíveis da identidade do projeto.

Não assumir que todos os nomes, imagens, descrições ou referências a franquias de terceiros podem ser publicados sem revisão. Manter créditos/origem e avaliar originalidade antes da versão pública.

## 4. Prioridades de reconstrução

### P0 — Fundação segura
1. Modelo de identidade e recuperação.
2. Catálogo oficial de criaturas com IDs estáveis.
3. Coleção persistente por guardião.
4. Carteira e livro de lançamentos controlados pelo backend.
5. Regras de segurança e testes automatizados.

### P1 — Primeiro ciclo jogável
1. Ritual de entrada e perfil do guardião.
2. Adoção real com confirmação e persistência.
3. Página de coleção.
4. Quiz com limite temporal e recompensa validada no servidor.
5. Mostruário público de criaturas comuns e especiais bloqueadas.

### P2 — Sistemas de profundidade
1. Evolução, atributos e raridade.
2. Caldeirão com as três modalidades.
3. União de criaturas e linhagem.
4. Laboratório experimental com IA e filtros de conteúdo.
5. Conquistas, perfil público e ranking.

### P3 — Conteúdo e comunidade
1. Cinemateca revisada.
2. Lista ampla de palavras/ingredientes permitidos.
3. Eventos e criaturas especiais de disponibilidade limitada.
4. Moderação, denúncias e controles de privacidade.

## 5. Regras de preservação

- Não substituir páginas legadas diretamente em `main`.
- Não publicar alterações diretamente na HostGator durante a reconstrução.
- Não migrar saldo ou nome do `localStorage` como se fossem dados verificados.
- Preservar os arquivos históricos e decidir destino por arquivo.
- Cada entrega funcional deve ter escopo pequeno, critérios de aceite e teste em homologação.
