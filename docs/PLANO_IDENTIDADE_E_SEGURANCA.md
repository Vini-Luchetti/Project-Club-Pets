# Clube do Corvo — Plano de identidade e segurança

**Status:** plano técnico de implementação, aprovado como direção em 20/12/2026.  
**Branch de trabalho:** `feature/project-foundation`.  
**Regra:** este documento não autoriza publicação em produção, migração destrutiva ou mesclagem da PR.

## 1. Objetivo

Construir uma identidade de Guardião simples para o jogador, segura no backend e flexível para evolução do produto. A arquitetura deve continuar íntegra mesmo se coleções, contas ou reputação adquirirem valor no futuro.

Princípios:
- simplicidade operacional e baixo acoplamento;
- validação e autorização no servidor;
- privilégio mínimo;
- identidade permanente e não transferível;
- dados privados separados dos dados públicos;
- alterações críticas auditáveis e idempotentes;
- nenhuma IA ou cliente tem autoridade para alterar o estado do jogo.

## 2. Identificadores: três conceitos distintos

1. **Firebase Auth UID:** identificador técnico da conta de autenticação. Privado; nunca é um código público de busca.
2. **Guardian ID:** identificador interno, opaco, único, imutável e intransferível. Referenciado pelas entidades do jogo.
3. **Nome público:** nome + sobrenome escolhidos pelo jogador. Único e permanentemente reservado.

Um eventual código público de busca/amizade/troca é uma quarta funcionalidade, ainda não decidida. Não assumir que o atual formato `CRV-...` terá essa finalidade. Não expor UID nem usar identificadores internos como credencial.

## 3. Nome composto configurável

### 3.1 Modelo

Armazenar separadamente:
- `firstName`
- `lastName`
- `displayName` (projeção formatada para exibição)
- `normalizedFullName` (chave de unicidade)

As listas de nomes e sobrenomes devem ficar em configuração/dados de catálogo, não embutidas em componentes da interface. O algoritmo deve combinar entradas aprovadas e produzir opções, mas a validação final e a reserva são sempre no servidor.

### 3.2 Regras

- Nome e sobrenome separados visualmente.
- Conjunto de caracteres simples e consistente; definir limites e normalização antes de ativar novos cadastros.
- Normalizar caixa, acentos e separadores para detectar colisões óbvias.
- Verificar unicidade da combinação completa em transação.
- Sugestões temporárias expiram; somente a confirmação do jogador reserva definitivamente.
- O nome completo reservado não volta ao conjunto disponível após exclusão.
- Mudança de nome futura exige política própria; não reutilizar nomes antigos por padrão sem decisão explícita.

### 3.3 Conteúdo proibido e impersonação

Manter listas configuráveis e versionadas de:
- termos administrativos e nomes de equipe/sistema;
- insultos, conteúdo discriminatório, sexual ou ofensivo;
- marcas, personagens e nomes protegidos ou reconhecíveis;
- combinações reservadas para suporte/moderação.

A verificação não deve depender apenas de igualdade literal. Aplicar normalização e regras conservadoras para variações triviais (pontuação, espaços, acentos e separadores). Similaridade fonética/visual avançada deve ser adicionada somente se houver uma biblioteca confiável, testes e controle de falsos positivos. Casos ambíguos devem falhar de forma segura ou ser encaminhados para revisão, sem prometer detecção perfeita.

Não copiar listas de terceiros sem avaliar licença, idioma, contexto e falsos positivos. A política deve ser revisável sem reescrever o fluxo de cadastro.

## 4. Compatibilidade com o Guardião de teste existente

O Guardião atual `Corvusdusk` deve permanecer intacto durante o desenho e a implementação inicial.

A migração para o modelo composto precisa ser explícita e não destrutiva:
- não apagar nem recriar o UID atual;
- não gerar um segundo Guardião para a mesma conta;
- não alterar a identidade permanente por simples abertura da aplicação;
- definir uma etapa de migração assistida ou estado legado antes de exigir nome composto;
- testar sessão existente, atualização de página e retorno após reinício dos emuladores.

Não atribuir sobrenome automaticamente ao Guardião existente sem decisão e confirmação do responsável pelo projeto.

## 5. Recuperação de conta

Métodos aprovados:
- link de autenticação por e-mail;
- autenticação Google.

Ambos devem vincular credenciais à conta Firebase já autenticada, preservando o UID e o Guardian ID. O fluxo não pode criar silenciosamente um Guardião duplicado.

Requisitos:
- iniciar o vínculo somente a partir de uma sessão autenticada e validada;
- tratar colisão de credencial já vinculada a outra conta como conflito explícito; nunca mesclar contas automaticamente;
- verificar o estado da autenticação antes de operações sensíveis;
- testar no Firebase Emulator e verificar limitações específicas do fluxo de e-mail link no emulador antes de declarar cobertura;
- não solicitar senhas, tokens ou e-mail privado pelo chat;
- permitir ao jogador confirmar que a conta está recuperável, sem expor credenciais.

## 6. Exclusão de conta e reserva permanente

A exclusão remove os dados de jogo e os vínculos de autenticação, observadas obrigações legais e retenções estritamente necessárias.

Dados de jogo a eliminar:
- perfil ativo e projeção pública;
- criaturas, galeria, inventário e materiais;
- saldo, lançamentos e progresso;
- quizzes, missões, conquistas e histórico de jogo;
- preferências e dados privados de recuperação;
- negociações e interesses pendentes, que devem ser cancelados ou encerrados de forma segura.

Retenção mínima:
- manter somente tombstone não público com a chave normalizada do nome e o Guardian ID, além do mínimo técnico indispensável para impedir reutilização;
- não manter e-mail, provedor de autenticação, criaturas, saldo, histórico de jogo ou perfil no tombstone;
- não permitir login, consulta de perfil ou reativação da identidade excluída;
- a retenção precisa ser compatível com obrigações legais e política de privacidade a definir.

A exclusão deve ser uma operação de backend com estado, confirmação reforçada, idempotência, processamento em lotes quando necessário e capacidade de retomar após falha parcial. Não implementar como exclusão direta pelo navegador. Não apagar o Guardião de teste agora.

## 7. Modelo de ameaça e controles

### 7.1 Clientes e usuários maliciosos
- Firestore deny-by-default.
- O cliente não grava diretamente saldo, ledger, propriedade, atributos, raridade, experiência, evolução, recompensas ou estado de negociação.
- Toda operação crítica verifica autenticação, autorização, propriedade, elegibilidade, limites e versão das regras no servidor.
- Validar tipos, tamanho, formato e valores permitidos de todo payload.
- Não confiar em IDs, preços, recompensas, timestamps ou resultados enviados pelo cliente.

### 7.2 Bots e automação abusiva
- Limites por UID e por operação, com janelas e respostas previsíveis.
- Idempotency keys para impedir duplicação de recompensas e operações.
- Cooldowns e limites diários calculados no servidor.
- App Check como camada adicional contra clientes não reconhecidos, sem tratá-lo como substituto de autenticação/autorização.
- Monitorar padrões anormais e prever suspensão/revisão sem apagar progresso automaticamente.

### 7.3 IA e conteúdo não confiável
- Tratar todo texto, imagem, saída de modelo e conteúdo externo como entrada não confiável.
- IA não recebe credenciais administrativas nem acesso direto de escrita ao Firestore.
- Restringir ferramentas e contexto ao mínimo necessário.
- Validar saídas estruturadas com schema, listas permitidas e regras determinísticas do backend.
- Nunca executar código, consultas ou comandos derivados diretamente de saída de IA.
- IA pode sugerir conteúdo criativo; somente o motor determinístico do jogo concede itens, criaturas, atributos, moeda ou propriedade.
- Registrar versão do modelo/prompt e resultado relevante quando isso for necessário para auditoria, sem armazenar dados pessoais desnecessários.

### 7.4 Administração e cadeia de suprimentos
- Separar funções administrativas das contas comuns.
- Privilégio mínimo para operadores, chaves e serviços.
- Segredos fora do frontend e do Git; revisar permissões e rotação.
- Dependências fixadas e atualizadas de forma controlada; avaliar vulnerabilidades sem aplicar correções destrutivas automaticamente.
- Revisar regras, Functions, índices e configuração antes de cada publicação.

### 7.5 Dados e continuidade
- Backups periódicos com política de retenção e testes de restauração.
- Ledger econômico append-only e correções compensatórias.
- Logs de auditoria para ações administrativas e transações críticas, sem registrar segredos.
- Plano de resposta a incidentes e reversão de versões.
- Monitoramento de uso, erros, custos e limites do Firebase antes de abrir o jogo ao público.

## 8. Critérios mínimos de aceite

A identidade não estará pronta até que testes demonstrem:
- dois Guardiões não conseguem reservar o mesmo nome normalizado;
- nomes proibidos e variações triviais são rejeitados no backend;
- o cliente não consegue criar, renomear ou excluir Guardiões diretamente;
- vincular e-mail/Google preserva o mesmo UID e Guardian ID;
- conflitos de credencial não mesclam contas;
- o Guardião legado não é perdido nem duplicado;
- exclusão remove dados de jogo e mantém somente a reserva mínima;
- exclusão repetida ou interrompida pode ser retomada sem inconsistência;
- nenhum cliente ou saída de IA consegue conceder moeda, criatura, atributo ou propriedade;
- testes negativos de autorização e limites passam no ambiente de emulação.

## 9. Ordem de implementação

1. Revisar o estado atual e testes existentes.
2. Definir esquema de identidade e compatibilidade com o Guardião legado.
3. Implementar gerador configurável e reserva de nome no backend.
4. Implementar interface de nome composto sem remover o fluxo legado antes da migração.
5. Implementar e testar vinculação de e-mail e Google.
6. Projetar e implementar exclusão idempotente.
7. Expandir testes de segurança, abuso e integridade.
8. Revisar dependências, App Check, backups, monitoramento e preparação de produção.

## 10. Progresso de implementação — primeira integração

Implementado na branch de desenvolvimento:
- motor configurável inicial de nomes e sobrenomes separados;
- callable para sugerir cinco combinações compostas, verificando reservas existentes;
- callable de criação que valida a combinação no servidor e exige que ela pertença à lista temporária emitida para a sessão;
- reserva do nome completo em transação Firestore, impedindo dupla reivindicação concorrente;
- Guardian ID interno aleatório com registro próprio, distinto do Firebase UID e do código público CRV;
- interface atualizada para exibir e selecionar nomes compostos;
- fluxo legado mantido temporariamente para compatibilidade.

Ainda pendente:
- executar testes de integração com Functions e Firestore Emulator;
- confirmar persistência e recuperação do Guardião após reiniciar os emuladores;
- migrar ou tratar de forma assistida Guardiões legados sem inventar sobrenomes;
- revisar a política de nomes protegidos e seus falsos positivos;
- revisar as regras e testes para o registro de IDs e nomes;
- recuperação por e-mail/Google, exclusão e controles ampliados ainda não implementados.

## 11. Proteção infantil e moderação

A arquitetura de proteção infantil e moderação foi detalhada em `docs/PLANO_PROTECAO_INFANTIL_E_MODERACAO.md`. As diretrizes devem orientar o produto desde o MVP. Chat privado, mídia enviada por usuários, mural textual e outras formas de comunicação livre permanecem desativados até que os controles correspondentes estejam implementados, testados e juridicamente revisados.

## 12. Limites desta etapa

Este plano não significa que os controles já estejam implementados. Não autoriza deploy, alteração de dados de produção, mesclagem da PR, habilitação de cobrança ou exclusão do Guardião existente. Cada etapa será testada localmente e registrada antes de avançar.
