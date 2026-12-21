# Clube do Corvo — Modelo de dados inicial (proposta v0.1)

**Status:** proposta técnica para revisão; ainda não implementada.  
**Objetivo:** estruturar a persistência online sem comprometer coleção, evolução, economia ou recuperação de conta.

## 1. Princípios

- O banco guarda estado persistente; o navegador mantém apenas cache e preferências não críticas.
- O cliente não pode conceder penas, criar criaturas, alterar atributos, mudar raridade, registrar recompensas ou editar ranking.
- Identificadores são gerados no servidor e não dependem de nome de usuário.
- O histórico econômico é append-only: correções geram lançamentos compensatórios, não apagam o passado.
- Catálogo (definições) e coleção (instâncias pertencentes a jogadores) são conceitos separados.
- Dados pessoais de recuperação ficam separados dos dados públicos do perfil.
- Campos públicos devem ser mínimos e controlados pelo guardião.

## 2. Entidades propostas

### `guardians/{guardianId}`

Identidade do guardião / conta do jogador.

Campos propostos:
- `guardianId`: ID opaco, gerado pelo backend.
- `displayName`: nome público escolhido/gerado.
- `displayNameNormalized`: forma normalizada para checagem de unicidade.
- `createdAt`, `updatedAt`.
- `status`: active, suspended ou deleted.
- `profileVisibility`: public ou private.
- `avatarId`: referência a avatar permitido.
- `companionCreatureId`: criatura exibida como companheira (opcional).

Não guardar senha em documento. Autenticação e e-mail de recuperação devem ficar no Firebase Authentication ou serviço equivalente.

### `guardianPrivate/{guardianId}`

Dados privados, com acesso restrito:
- `recoveryEmail` (ou referência ao provedor de autenticação, evitando duplicação desnecessária).
- `recoveryConfiguredAt`.
- preferências privadas estritamente necessárias.

Não expor esta coleção em consultas públicas, ranking ou perfil.

### `creatureCatalog/{speciesId}`

Definição oficial de uma espécie/forma:
- `name`, `description`, `imageAssetId`.
- `affinities[]`.
- `rarityId`.
- `baseAttributes`: estrutura tipada para ataque, defesa, velocidade e energia (escalas pendentes).
- `abilities[]`: referências a habilidades catalogadas.
- `evolutionPaths[]`: referências a formas/estágios possíveis.
- `availability`: normal, achievement, event, secret ou disabled.
- `catalogVersion`, `active`.

A definição de espécie não é a criatura individual de um jogador.

### `creatureInstances/{creatureId}`

Instância individual pertencente a um guardião:
- `ownerGuardianId`.
- `speciesId`, `formId`, `rarityId`.
- `level`, `experience`, `evolutionStage`.
- `attributes` (valores resultantes, validados no backend).
- `abilityIds[]`.
- `origin`: starter, adoption, alchemy, breeding, experiment, event ou adminGrant.
- `parentCreatureIds[]` (opcional; para linhagem).
- `createdAt`, `updatedAt`.
- `isArchived` (somente se houver regra explícita; não apagar coleção).

O proprietário e os valores de jogo só podem ser alterados por operações autorizadas do backend.

### `wallets/{guardianId}`

Saldo materializado para leitura rápida:
- `balance`.
- `updatedAt`.
- `version` (controle otimista/concorrência).

O saldo é uma projeção; o histórico de lançamentos é a fonte de auditoria.

### `walletLedger/{entryId}`

Livro de lançamentos:
- `guardianId`.
- `amount` (positivo ou negativo).
- `reason`: quizReward, missionReward, adoptionCost, alchemyCost, eventReward, correction.
- `referenceId` (opcional).
- `createdAt`.
- `idempotencyKey`.

Não permitir edição/exclusão pelo cliente. Operações que alteram saldo e inventário devem ser transacionais.

### `quizDefinitions/{quizId}` e `quizAttempts/{attemptId}`

Definições e tentativas:
- Definição: perguntas, opções, respostas, versão, estado e janela de disponibilidade. Respostas corretas nunca devem ser entregues ao cliente antes da conclusão.
- Tentativa: guardião, quiz/versão, respostas submetidas, resultado, recompensa calculada no servidor, timestamps e chave de idempotência.

### `achievements/{achievementId}` e `guardianAchievements/{recordId}`

Catálogo de conquistas separado dos registros de conquistas efetivamente obtidas. O backend valida pré-requisitos e concede cada conquista uma única vez.

### `craftingRecipes/{recipeId}` e `craftingOperations/{operationId}`

Receitas e execuções do Caldeirão:
- Alquimia: ingredientes, custos, condições e resultado definido por receita.
- União de Criaturas: criaturas de origem, compatibilidade, regra/versão de herança, custo e resultado.
- Laboratório Experimental: entradas estruturadas, versão do prompt, resposta/arte conceitual da IA e resultado submetido à validação do motor do jogo.

A saída textual ou visual da IA não concede automaticamente criatura ou atributo. O backend calcula e valida o resultado final.

### `publicProfiles/{guardianId}`

Projeção pública mínima, separada da conta:
- `displayName`, `avatarId`, `companionCreatureSummary`.
- `achievementHighlights[]`.
- `publicStats`.
- `updatedAt`.

Somente o backend atualiza a projeção. Não publicar e-mail, identificadores de autenticação, histórico privado ou dados de recuperação.

### `leaderboardSnapshots/{seasonOrPeriod}`

Snapshots de ranking calculados no servidor:
- lista limitada de posições, guardianId e pontuação.
- versão da fórmula e data de cálculo.

A fórmula de pontuação e eventual sazonalidade permanecem pendentes. Não calcular ranking confiável com valores enviados pelo navegador.

## 3. Relações principais

- Um guardião possui várias instâncias de criaturas.
- Uma espécie do catálogo pode existir em muitas coleções.
- Uma instância pode ter zero, um ou dois progenitores, conforme origem.
- Uma operação do Caldeirão pode produzir uma instância e lançamentos de carteira, dentro de uma transação/coordenador idempotente.
- Uma tentativa de quiz pode gerar no máximo uma recompensa válida.
- Conquistas podem desbloquear disponibilidade de espécies, receitas ou cosméticos.

## 4. Operações críticas no backend

1. Criar guardião e reservar nome público.
2. Vincular/verificar e-mail de recuperação.
3. Adotar criatura e debitar custo de forma atômica.
4. Recompensar quiz/atividade com idempotência.
5. Evoluir criatura após validar experiência, itens e pré-requisitos.
6. Executar receita de Alquimia.
7. Executar União de Criaturas.
8. Processar experimento com IA e validar o resultado.
9. Conceder conquista.
10. Atualizar estatísticas e snapshots de ranking.

Todas devem verificar autenticação, propriedade, limites, versão das regras, idempotência e consistência antes de gravar.

## 5. Acesso e segurança — direção para Firestore

- Negar por padrão.
- Usuário lê apenas seus dados privados e de coleção.
- Usuário não grava diretamente campos econômicos, atributos, raridade, experiência, evolução ou propriedade.
- Catálogo ativo pode ser lido por clientes autenticados (ou publicamente, se a decisão de produto permitir); escrita apenas por administração confiável.
- Perfil público lê somente a projeção pública.
- Ranking lê apenas snapshots publicados.
- Ledger e registros de auditoria são somente leitura para o titular, ou nem mesmo expostos integralmente ao cliente.
- Operações críticas passam por Cloud Functions/servidor com Admin SDK e validação.
- App Check, limites de taxa, validação de payloads e monitoramento devem ser considerados antes de abrir o serviço.

## 6. Decisões ainda necessárias

- Se haverá uma conta por guardião ou perfis de jogadores sob uma conta de responsável.
- Fluxo de autenticação por link de e-mail e recuperação em dispositivos compartilhados.
- Política de nome único e renomeação.
- Escalas, atributos, afinidades, raridades e evolução.
- Custos e recompensas.
- Regras de herança e probabilidades.
- Perfil público e privacidade padrão.
- Retenção, exclusão e exportação de dados.
- Limites operacionais, custos e plano de backup do Firebase.

## 7. Próxima validação

Antes de criar coleções reais, validar o fluxo de conta e recuperação, desenhar exemplos completos de documentos e transações (adoção, quiz, evolução e cruzamento), estimar consultas/custos e preparar regras de segurança testáveis no emulador.


## 8. Identidade permanente, nome composto e exclusão — decisões de produto

### Nome do Guardião
- Nome público composto por duas partes: `firstName` e `lastName`.
- O nome completo normalizado será único e permanentemente reservado, mesmo após exclusão.
- Gerador futuro baseado em listas separadas e aprovadas; o atual gerador de prefixo+sufixo não é a solução final aprovada.
- Validar cada parte e a combinação completa contra palavras proibidas, nomes reservados, impersonação e personagens/marcas protegidos ou reconhecíveis.
- A validação de unicidade e reserva será feita no servidor.
- Critérios de similaridade e listas finais ainda serão especificados.

### Identificador
- Cada Guardião recebe um ID interno único, imutável e intransferível.
- Não confundir UID de autenticação, ID interno do Guardião e eventual código público para localizar jogadores.
- O uso do formato `CRV-...` como identificador de destino para trocas não foi decidido.

### Exclusão
- Criar operação backend de exclusão completa e idempotente.
- Remover perfil, coleção, criaturas, carteira, ledger/dados de jogo, materiais, conquistas, quizzes, progresso e vínculos de autenticação, respeitando retenções legais aplicáveis.
- Preservar apenas tombstone mínimo de nome/ID para impedir reutilização; sem perfil ativo ou dados de jogo.
- Cancelar/resolver negociações pendentes antes de finalizar.
- Implementar confirmação reforçada e estado de exclusão para permitir retomar com segurança caso haja falha parcial.

## 9. Economia — direção aprovada

- Uma moeda principal gratuita, sem dinheiro real e sem moeda externa.
- Nome, símbolo e rótulo visual ainda não definidos; armazenar identidade da moeda em configuração/catalogue e manter código interno estável, evitando strings repetidas no código.
- Ingredientes e materiais do Caldeirão são itens, não moedas.
- Quizzes diários, desafios semanais, missões e conquistas serão fontes de emissão.
- Sem loteria ou recompensa paga aleatória; recompensas e condições deverão ser previsíveis.
- Definir limites, valores, custos, emissão total e mecanismos antiabuso antes de ativar economia.

## 10. Recuperação de conta — direção aprovada

- Métodos desejados: link de e-mail e Google, sem senha tradicional.
- Vincular ambos à mesma conta Firebase existente, preservando UID e Guardião.
- Validar no Emulator Suite com contas fictícias antes de teste integrado real.
- Não solicitar ao usuário que compartilhe e-mail ou credenciais no chat.
