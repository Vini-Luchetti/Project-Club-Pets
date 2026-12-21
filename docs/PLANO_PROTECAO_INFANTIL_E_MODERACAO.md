# Clube do Corvo — Plano de proteção infantil e moderação

**Status:** diretrizes de produto e segurança para desenho; ainda não implementadas.
**Branch de trabalho:** `feature/project-foundation`.
**Regra:** este documento não autoriza publicação, coleta de documentos pessoais, implantação de verificação invasiva, nem abertura de comunicação entre usuários.

## 1. Princípio central

O Clube deve ser projetado como um ambiente que pode ser utilizado por crianças e adolescentes. A proteção não pode depender de a criança reconhecer o risco, bloquear sozinha um adulto ou denunciar corretamente. Segurança por padrão, minimização de dados e prevenção de contato prejudicial são requisitos estruturais.

O objetivo operacional não é declarar que o sistema consegue identificar "quem é predador" com certeza. O sistema deve detectar comportamentos e tentativas de violar regras, limitar oportunidades de abuso, interromper contato, encaminhar casos para revisão humana e documentar decisões proporcionais.

## 2. Escopo e referência normativa

A Lei nº 15.211/2025 (ECA Digital) alcança produtos e serviços direcionados a crianças e adolescentes ou de acesso provável por eles. O enquadramento concreto do Clube, suas funcionalidades e obrigações específicas deve ser revisado juridicamente antes da abertura pública. O desenho deve considerar, entre outros pontos, privacidade e segurança elevadas, ferramentas de supervisão parental, restrição de contato não autorizado, moderação e salvaguardas de jogos com interação entre usuários.

Referências oficiais para revisão:
- Lei nº 15.211/2025: https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15211.htm
- Lei nº 14.852/2024 (Marco Legal dos Jogos Eletrônicos): https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2024/lei/l14852.htm

Este plano é técnico e de produto; não substitui parecer jurídico específico nem avaliação de impacto à proteção de dados.

## 3. Decisão de segurança para o MVP

Até que autenticação, moderação, suporte e controles parentais estejam implementados e testados:

- Não haverá chat privado, mensagens diretas, voz, vídeo ou envio de arquivos entre jogadores.
- Não haverá campos livres de biografia, comentários, mural textual, nomes de clã ou mensagens em propostas de troca.
- Perfil público, se habilitado, exibirá somente campos predefinidos e aprovados.
- Não haverá links externos, telefone, e-mail, redes sociais ou localização em perfis e interações.
- Não haverá ferramenta de busca de usuários por dados pessoais.
- Recursos sociais ficarão desativados por padrão e não serão habilitados apenas porque a interface estiver pronta.

A troca futura deverá começar por propostas estruturadas (criatura oferecida, criatura desejada, aceitar/recusar/cancelar), sem conversa livre. O mural "tenho interesse" deverá usar opções predefinidas e não permitir que um jogador convide outro para contato externo.

## 4. Controles por camada

### 4.1 Conta, faixa etária e responsáveis
- Definir público-alvo e faixas etárias com revisão jurídica e de privacidade.
- Não confiar exclusivamente em autodeclaração quando a lei exigir mecanismo confiável de verificação.
- Coletar o mínimo necessário; não solicitar documento, selfie ou dado sensível sem necessidade demonstrada, base legal, fornecedor avaliado e análise de impacto.
- Projetar vínculo e supervisão de responsável quando aplicável, com configurações protetivas ativadas por padrão.
- O vínculo de responsável não deve expor mais dados da criança do que o necessário nem permitir vigilância desproporcional.

### 4.2 Interação e exposição
- Bloquear por padrão comunicação de adultos com crianças, salvo mecanismo autorizado e juridicamente validado.
- Não oferecer DM ou chat no MVP.
- Usar listas de opções e conteúdo moderado previamente; texto livre somente após avaliação específica.
- Separar visibilidade de perfil, descoberta, negociação e comunicação. Tornar um perfil público não deve abrir canal de contato.
- Permitir bloquear outro usuário e ocultar imediatamente suas interações.

### 4.3 Sinais comportamentais de risco
Tratar como sinais para prevenção/revisão, nunca como prova isolada de crime:
- tentativas repetidas de inserir contato externo, telefone, e-mail, redes sociais ou links;
- tentativas de pedir segredo, fotos, vídeos, dados pessoais ou encontro presencial;
- linguagem sexual, ameaças, chantagem, presentes ou recompensas condicionadas à interação;
- insistência após recusa, bloqueio ou limite;
- criação repetida de contas após suspensão;
- tentativa de contornar filtros, limites etários ou controles parentais;
- padrões coordenados de assédio, perseguição ou aliciamento.

Não inferir idade, intenção sexual ou identidade criminosa apenas por nome, avatar, aparência, estilo de escrita ou uma pontuação automatizada.

### 4.4 Denúncia e bloqueio
- Disponibilizar denúncia simples, visível e acessível à criança e ao responsável.
- Categorias claras: contato inadequado, pedido de informação pessoal, assédio/ameaça, conteúdo sexual, fraude/impersonação e outros.
- Ao bloquear, interromper imediatamente a interação entre as contas e ocultar convites/propostas futuros.
- Casos graves podem gerar suspensão preventiva de funcionalidades ou da conta, com revisão humana célere.
- Disponibilizar canal de recurso para medidas de moderação, sem revelar dados da vítima ou detalhes que facilitem evasão.
- Não prometer anonimato absoluto da denúncia quando a lei exigir identificação técnica do notificante; explicar claramente os dados necessários e seu uso.

### 4.5 Moderação humana e resposta a incidentes
- Manter fila restrita de denúncias com prioridade por risco.
- Separar quem investiga de quem pode alterar regras, contas administrativas e dados de produção sempre que viável.
- Registrar motivo, evidência mínima necessária, decisão, responsável, horário e recurso.
- Aplicar medidas graduais e proporcionais: limitação de recurso, bloqueio de contato, suspensão temporária, suspensão prolongada ou encerramento.
- Em suspeita de exploração sexual infantil ou risco iminente, seguir protocolo jurídico e de encaminhamento às autoridades competentes. Não baixar, copiar, redistribuir ou pedir que usuários reenviem material sexual envolvendo menores. Preservar somente registros técnicos estritamente necessários e permitidos, com acesso restrito e orientação jurídica.
- Treinar moderadores para não contatar a criança fora dos canais oficiais nem prometer sigilo que não possa ser mantido.

### 4.6 Segurança técnica e antiabuso
- Firestore deny-by-default e operações sensíveis exclusivamente no backend.
- Autorização por função e contexto; nenhuma conta comum recebe privilégios administrativos por custom claims controláveis pelo cliente.
- MFA para administradores e acesso administrativo separado das contas de jogo.
- App Check como defesa adicional contra clientes não reconhecidos, combinado com autenticação, regras e validação no servidor.
- Rate limits por UID, IP/rede quando proporcional, dispositivo/sessão e operação, sem depender de um único identificador.
- Controles contra criação massiva de contas, automação, enumeração de usuários e abuso de denúncias.
- Banimentos e restrições mantidos no servidor; nova conta não deve apagar automaticamente histórico de abuso.
- Logs de auditoria imutáveis ou protegidos contra alteração por operadores comuns.
- Segredos, chaves administrativas e credenciais nunca no frontend ou repositório.
- Backups, alertas de anomalia, plano de resposta e teste de restauração.

### 4.7 IA e ferramentas automatizadas
- IA pode classificar sinais e priorizar uma fila, mas não deve decidir sozinha banimento permanente, declarar alguém criminoso ou acessar dados além do mínimo.
- Nenhuma IA terá credencial administrativa, acesso irrestrito ao banco ou capacidade de alterar saldo, criaturas, permissões ou sanções diretamente.
- Toda saída de IA é dado não confiável; schema e regras determinísticas validam qualquer ação.
- Decisões graves exigem revisão humana, trilha de auditoria e possibilidade de recurso.
- Não usar reconhecimento facial, inferência de idade por aparência ou análise emocional como atalho sem necessidade, base legal, avaliação de impacto e revisão especializada.

## 5. Arquitetura sugerida para moderação

Coleções/entidades conceituais, a detalhar antes da implementação:
- `userSafetyState`: estado mínimo de segurança da conta (ativa, limitada, suspensa, encerrada), sem expor publicamente.
- `blocks`: relações de bloqueio, privadas e consultáveis somente pelo backend e partes autorizadas.
- `reports`: denúncias com categoria, alvo, contexto mínimo, estado, prioridade e timestamps.
- `moderationCases`: caso de revisão, decisões, responsáveis e recursos.
- `moderationAudit`: trilha append-only de ações administrativas.
- `guardianLinks`: vínculo de responsável, consentimentos e escopo de controles, com acesso estritamente limitado.

As entidades acima são propostas, não coleções já criadas. Evitar guardar conversas ou conteúdo sensível que o produto não precisa coletar.

## 6. Plano de entrega por etapas

### Etapa A — antes de qualquer recurso social
- Corrigir e validar persistência/recuperação da identidade.
- Definir público-alvo, faixa etária, política de privacidade, termos e canal de suporte.
- Finalizar matriz de permissões e modelo de ameaça.
- Implementar rate limits, monitoramento e proteção administrativa básica.
- Testar abuso de cadastro, enumeração e chamadas repetidas.

### Etapa B — antes de perfis públicos e ranking
- Implementar controles de privacidade e visibilidade por padrão.
- Garantir que perfil público não revele UID, e-mail, idade, localização ou dados de contato.
- Implementar denúncia, bloqueio, revisão e recurso.
- Criar console de moderação com MFA, papéis restritos e auditoria.

### Etapa C — antes de trocas, mural e clãs
- Avaliar risco específico de cada recurso e controles parentais.
- Começar sem texto livre, sem anexos e sem DM.
- Implementar consentimentos/autorizações necessários, limites e bloqueio.
- Fazer testes adversariais com cenários de aliciamento, assédio, evasão e contas múltiplas.
- Só habilitar após revisão jurídica, de privacidade e segurança.

## 7. Critérios mínimos de aceite

- Um usuário não consegue iniciar comunicação privada com criança.
- Um bloqueio impede novas interações e convites entre as contas.
- Uma denúncia gera caso rastreável e não revela a identidade da vítima ao denunciado.
- Usuário suspenso não recupera privilégios apenas criando outra conta.
- Operador sem papel adequado não consegue consultar casos sensíveis nem alterar sanções.
- Toda ação administrativa crítica gera auditoria.
- IA não consegue executar ações administrativas ou conceder ativos.
- Dados de crianças não aparecem em logs, URLs, analytics ou perfis públicos sem necessidade e fundamento.
- Testes simulam abuso de conta, automação, falsas denúncias, evasão de suspensão e tentativas de contato externo.

## 8. Não objetivos

- Não criar um "detector de predadores" baseado em perfil, aparência ou IA.
- Não coletar documentos ou biometria de todos os jogadores por padrão.
- Não abrir chat para depois tentar moderá-lo.
- Não prometer proteção absoluta; documentar riscos residuais, resposta e melhoria contínua.
- Não habilitar funcionalidades sociais antes de controles correspondentes.

## 9. Estado atual

Nenhum dos controles específicos deste plano está implementado por este documento. A base atual tem regras iniciais de Firestore e testes de autorização, mas ainda não tem sistema de denúncias, bloqueio social, moderação humana, supervisão parental, verificação de idade, App Check ou monitoramento antiabuso completo.

A próxima tarefa técnica imediata continua sendo estabilizar identidade e persistência em ambiente local, sem criar novos Guardiões a cada reinício. A segurança infantil deve orientar o desenho desde já, mesmo que as funcionalidades sociais sejam entregues posteriormente.
