# Clube do Corvo — Cânone funcional e técnico v1.0

**Status:** documento inicial de referência.  
**Base:** versão atual do repositório `main` e pacote ZIP fornecido em 14/12/2026.  
**Regra de leitura:** itens marcados como **aprovados** refletem decisões do responsável pelo projeto; itens **em definição** ainda exigem desenho, teste ou balanceamento.

## 1. Visão do produto

O Clube do Corvo evoluirá de um portal de adoção de criaturas para um jogo web gratuito de coleção, descoberta, evolução e experimentação. A experiência deve ser lúdica, envolvente, simples de acessar e adequada a um público jovem, sem compras, pagamentos ou mecânicas que obriguem o jogador a gastar dinheiro.

A inspiração em jogos de cartas colecionáveis e em mecânicas de comparação de atributos (como Super Trunfo) é apenas conceitual. O Clube terá identidade visual, universo, criaturas, regras, textos e implementação próprios.

## 2. Princípios aprovados

- Gratuito: sem compras, cartão, QR Code ou moeda paga.
- Simplicidade de acesso: evitar senha tradicional e formulários extensos.
- Persistência: F5, fechamento do navegador e retorno em outro dia não podem apagar o progresso.
- Recuperação: oferecer mecanismo de recuperação por e-mail para troca/perda de dispositivo.
- Segurança: saldo, recompensas, adoções, evolução e resultados devem ser validados no backend.
- Proteção do progresso: atualizações não podem apagar coleções, conquistas ou histórico legitimamente obtidos.
- Conteúdo controlado: priorizar listas predefinidas em vez de campos de texto livre.
- Desenvolvimento incremental: preservar o material existente e evoluir por módulos, com ambiente de testes separado da versão pública.

## 3. Universo e criaturas

### 3.1 Natureza / afinidade

A criatura pode ter uma ou mais afinidades. A lista inicial proposta inclui:
- Dracônico
- Sombrio
- Luminoso
- Aquático
- Ígneo
- Natural
- Arcano
- Terreno
- Aéreo
- Neutro (sem afinidade elemental)

A lista é expansível. Natureza não determina automaticamente todas as habilidades: uma criatura Sombria pode, por exemplo, possuir um ataque de Luz.

### 3.2 Atributos e habilidades

Manter conceitos separados:
- **Natureza/afinidade:** identidade elemental ou mágica.
- **Atributos:** valores comparáveis, como ataque, defesa, velocidade e energia.
- **Habilidades:** ações ou poderes próprios, que podem combinar afinidades diferentes.

Os nomes finais, escala numérica, limites e fórmulas de balanceamento serão definidos em etapa própria.

### 3.3 Raridade e disponibilidade

O Bestiário exibirá um mostruário maior que o conjunto imediatamente adotável:
- Criaturas disponíveis para obtenção normal.
- Criaturas especiais desbloqueáveis por conquistas, missões, atividade ou evolução.
- Criaturas raras/secretas, eventualmente representadas por silhuetas e pistas, com obtenção de longo prazo ou descoberta especial.

Algumas espécies ou variantes poderão permanecer indisponíveis por longos períodos. Eventos sazonais podem ser considerados. Critérios e calendário ainda serão definidos.

## 4. Evolução

Tratar como dimensões relacionadas, mas independentes:
1. **Nível:** progresso/experiência da criatura.
2. **Estágio de evolução:** transformação ou forma evolutiva.
3. **Raridade:** classificação da espécie ou variante.

Evoluir não deve aumentar automaticamente a raridade em todos os casos. Algumas criaturas poderão evoluir mantendo a raridade; outras poderão desbloquear variantes especiais. Evolução poderá alterar atributos, habilidades e aparência, conforme regras controladas pelo jogo.

## 5. Caldeirão — três modalidades aprovadas

### I. Alquimia
Combinação de ingredientes/elementos com receitas e resultados definidos pelo jogo. Pode incluir receitas conhecidas e descobertas.

### II. União de Criaturas
Combinação de duas criaturas compatíveis para gerar descendência. Regras próprias de herança de afinidades, atributos, habilidades e potencial de mutação. O resultado deve ser validado pelo motor do jogo.

### III. Laboratório Experimental
O jogador escolhe duas criaturas e a IA oferece uma interpretação criativa de uma possível descendência. Cada criatura terá uma ficha/código estruturado para a IA compreender espécie, natureza, raridade, atributos, habilidades e herança.

**Regra crítica:** a IA pode sugerir conceitos e variações, mas não decide livremente saldo, atributos finais, raridade, elegibilidade ou concessão de criaturas. O backend valida e aplica regras determinísticas para preservar equilíbrio e impedir resultados abusivos. A possibilidade de descendente mais raro é desejada, mas suas probabilidades e condições ainda serão definidas.

## 6. Guardião, identidade e nomes

- Criar identidade de guardião sem exigir senha tradicional no fluxo inicial.
- Gerar ID exclusivo.
- Oferecer nome automático por gerador procedural de sílabas, prefixos e sufixos, com alternativas e confirmação.
- Controlar nomes no servidor: unicidade, tamanho, caracteres permitidos, palavras reservadas e limite de tentativas.
- Preferir vocabulário predefinido e amplo para nomes, títulos, apelidos, personalidades e descrições, reduzindo texto livre e necessidade de moderação.
- Permitir vinculação/recuperação por e-mail para recuperar a conta em outro dispositivo.
- Manter sessão automática no dispositivo habitual.

A estratégia exata de autenticação e recuperação deve ser testada antes da implementação. Um ID público, sozinho, não é credencial segura.

## 7. Perfil público, comunidade e ranking

- Cada guardião terá uma página de perfil.
- Perfis poderão ser visitados por outros jogadores, com opção de privacidade a definir.
- O perfil poderá exibir nome, avatar, criatura companheira, conquistas, estatísticas e coleção, conforme configurações de privacidade.
- Ranking inicial: Top 10, com arquitetura preparada para Top 50.
- Pontuação não deve premiar apenas quantidade de criaturas; considerar variedade, descobertas, evolução e conquistas.
- Não há decisão de incluir chat, mensagens livres, batalhas ou clãs nesta fase.

## 8. Recompensas e ritmo de jogo

O progresso será gratuito, por atividades como quizzes, missões, descobertas, evolução e conquistas.

Ideia aprovada para desenho: ciclos de até quatro quizzes/atividades e posterior intervalo ou condição de desbloqueio. Um intervalo de cinco minutos foi citado como exemplo inicial, não como parâmetro final.

Regras a definir:
- quantidade de atividades por ciclo;
- duração do intervalo;
- recompensa por acerto/conclusão;
- limites diários e prevenção de repetição automatizada;
- critérios para liberar novas atividades.

O jogador não deve perder criaturas já conquistadas como punição ou forma de pagamento.

## 9. Conteúdo seguro e moderação

- Preferir seletores, listas e combinações de vocabulário previamente aprovadas.
- Evitar campos de texto livre sempre que possível.
- Exibir mensagens temáticas e claras quando uma opção não for permitida.
- Validar nomes e conteúdo também no backend.
- Qualquer recurso futuro que aceite texto, imagem ou conteúdo externo precisará de política de moderação apropriada.

## 10. Arquitetura técnica — direção inicial

### Frontend
A base atual é HTML, CSS e JavaScript vanilla. A evolução deve preservar o que for útil e evitar reescrita total sem justificativa.

### Backend e dados
Firebase é a opção inicial preferida para autenticação, banco de dados e funções de backend, sujeita à validação de custos, limites e desenho de segurança.

### Hospedagem
A hospedagem atual informada é HostGator, com publicação por FTP. O subdomínio candidato é `clubecorvo.geralzona.com`, ainda sujeito à confirmação de DNS, SSL e configuração da hospedagem.

### Regras de integridade
- O cliente nunca será autoridade para conceder moedas, adotar criaturas, definir resultados de cruzamento ou alterar ranking.
- Operações críticas devem ser validadas no backend e, quando necessário, executadas atomicamente.
- Segredos e credenciais administrativas nunca devem ser incluídos no frontend ou commitados no repositório.

### Backup
Planejar exportações/cópias de segurança periódicas do banco, além da persistência em nuvem. Cache local do navegador não substitui backup.

## 11. Mapa de páginas proposto

- Praça Central: boas-vindas, novidades, destaques e acesso às atividades.
- Bestiário: catálogo, filtros, disponibilidade, raridade e fichas.
- Caldeirão: Alquimia, União de Criaturas e Laboratório Experimental.
- Cinemateca: vídeos, histórias e coleções.
- Meu Guardião: perfil, carteira, inventário, evolução e histórico.
- Conquistas: missões, quizzes, recompensas e Hall dos Guardiões.
- Hall dos Guardiões: ranking Top 10 inicialmente, preparado para Top 50.
- Administração: gestão de criaturas, atributos, raridades, receitas, quizzes, recompensas, usuários e moderação.

## 12. Decisões ainda pendentes

- Escalas e fórmulas de atributos.
- Lista definitiva de afinidades, raridades e estágios.
- Regras e probabilidades de evolução e descendência.
- Regras de pontuação do ranking.
- Limites e intervalos de quizzes.
- Campos públicos e controles de privacidade do perfil.
- Fluxo de recuperação por e-mail e comportamento em dispositivos compartilhados.
- Custos e configuração final do Firebase.
- DNS, SSL e publicação do subdomínio.
- Definição de quais criaturas do catálogo atual serão comuns, especiais ou secretas.

## 13. Regra de preservação

Nenhuma publicação ou migração poderá substituir o site público sem backup e validação. Dados de jogadores deverão ser preservados em migrações futuras, com plano de reversão e testes de integridade.


## 14. Identidade permanente, nomes e exclusão de conta — decisões aprovadas em 20/12/2026

- O nome do Guardião será composto por **nome + sobrenome**, apresentados separadamente (exemplo: Corvus Dust).
- O nome completo será único e ficará permanentemente reservado, inclusive após exclusão da conta. Não poderá ser reutilizado.
- Cada Guardião terá um identificador próprio, único, imutável e intransferível. A conta/identidade não poderá ser vendida, transferida ou trocada entre jogadores.
- O formato e a finalidade de um eventual código público de localização/convite ainda não foram definidos. Não assumir que o identificador interno ou o exemplo `CRV-...` será usado como código de destino para trocas.
- O gerador usará listas separadas de nomes e sobrenomes aprovados. A geração, a validação de palavras proibidas, a unicidade e a reserva definitiva ocorrerão no servidor.
- A política de nomes deverá bloquear insultos, conteúdo discriminatório, sexual ou ofensivo, termos administrativos, tentativas de impersonação e nomes de personagens/marcas protegidos ou reconhecíveis (ex.: Pato Donald). A política deverá considerar combinações e variações óbvias, não apenas correspondência literal.
- As listas definitivas, critérios de similaridade, processo de revisão e eventuais exceções ainda serão desenhados antes da implementação. Não aprovar automaticamente o atual gerador procedural de prefixos/sufixos.

### Exclusão de conta

- O produto oferecerá uma opção explícita de exclusão de conta, com confirmação reforçada e aviso de irreversibilidade.
- A exclusão removerá os dados de jogo associados: perfil, coleção/galeria, moedas, materiais, conquistas, progresso, quizzes, histórico de jogo e vínculos de autenticação, observadas as obrigações legais e de segurança aplicáveis.
- Para cumprir a regra de não reutilização, poderá permanecer um registro mínimo de tombstone/reserva contendo somente os identificadores e a chave normalizada indispensáveis para impedir reutilização de nome e ID. Esse registro não será uma conta ativa nem um perfil consultável.
- Trocas pendentes, bloqueios de negociação e outras operações em andamento deverão ser cancelados ou resolvidos de forma segura antes da exclusão.
- A exclusão deverá ser implementada como fluxo de backend idempotente, auditável e resistente a falhas parciais; não será uma simples exclusão feita pelo navegador.

## 15. Economia — direção aprovada em 20/12/2026

- O jogo terá uma única moeda principal, gratuita, sem compra com dinheiro real e sem moedas externas.
- O nome, símbolo e identidade visual da moeda ainda não foram escolhidos. Não espalhar rótulos de moeda em strings ou código; usar identificador interno estável e metadados configuráveis.
- Materiais de criação (ingredientes, fragmentos, escamas etc.) são itens, não moedas.
- Quizzes diários e desafios semanais serão fontes planejadas de emissão de moeda, além de missões e conquistas.
- Recompensas serão previsíveis e baseadas em participação/desempenho e regras publicadas; não haverá loteria ou sorteio pago.
- Valores, limites, cadência, custos e balanceamento permanecem pendentes de desenho.

## 16. Recuperação de conta — direção aprovada em 20/12/2026

- Oferecer vinculação e acesso por link de e-mail e por Google, sem senha tradicional.
- Ambos os provedores deverão estar vinculados à mesma identidade Firebase/UID existente, sem criar Guardião duplicado.
- Testes iniciais serão feitos com contas fictícias no Emulator Suite. Nenhum endereço de e-mail precisa ser enviado à assistente.
- A implementação deverá preservar o Guardião de teste existente durante os testes de vinculação, salvo autorização posterior para apagá-lo.
