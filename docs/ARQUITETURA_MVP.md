# Clube do Corvo — Arquitetura técnica da primeira versão jogável

**Versão:** proposta v0.1  
**Status:** desenho técnico para revisão; não há Firebase conectado nem código de produção implementado.  
**Objetivo:** orientar a construção de uma primeira versão jogável, pequena e segura, sem antecipar todas as mecânicas futuras.

## 1. Situação atual e ambiente

O responsável informou que os arquivos foram removidos do domínio e que o site não está mais online. Portanto, não há publicação ativa a preservar neste momento. Ainda assim:
- `main` permanece como referência histórica e ponto de retorno.
- `develop` recebe apenas trabalho integrado e revisado.
- `feature/project-foundation` mantém esta etapa de fundação.
- A hospedagem e o novo subdomínio serão configurados somente quando houver uma versão de homologação aprovada.

Não apagar nem reescrever o material legado: ele é matéria-prima e registro histórico.

## 2. Stack proposta

### Frontend
- HTML semântico, CSS e JavaScript modular (ES Modules).
- Manter a abordagem vanilla inicialmente para reduzir curva de aprendizado e facilitar hospedagem estática.
- Separar dados do catálogo, componentes de interface e serviços de acesso ao backend.
- Não adicionar framework sem uma necessidade demonstrada.

### Serviços Firebase candidatos
- **Firebase Authentication:** identidade/sessão e vinculação de método de recuperação.
- **Cloud Firestore:** perfis, catálogo, inventário, carteira, histórico e atividades.
- **Cloud Functions for Firebase:** operações críticas e validação no servidor.
- **Firebase App Check:** reduzir abuso de endpoints por clientes não autorizados.
- **Firebase Emulator Suite:** desenvolver e testar localmente sem alterar dados reais.
- **Firebase Hosting:** alternativa de hospedagem para homologação ou produção; não é obrigatório se a HostGator continuar adequada.

A escolha final de plano, região, limites, custos e serviços deve ser verificada na criação do projeto Firebase. Não habilitar faturamento nem publicar regras permissivas como etapa de conveniência.

## 3. Identidade e recuperação — fluxo recomendado para protótipo

### Primeira visita
1. O jogador inicia o ritual de entrada.
2. O backend cria uma identidade de sessão/conta e um ID opaco.
3. O jogo sugere nomes de Guardião a partir de vocabulário aprovado.
4. O jogador escolhe um nome disponível.
5. O backend reserva o nome e cria perfil inicial e estado de jogo.
6. O navegador mantém a sessão autenticada de forma persistente no dispositivo.

### Recuperação
- Oferecer vinculação de e-mail por fluxo de verificação/link seguro, com texto claro de que o e-mail serve para recuperar o progresso.
- O e-mail não será público e não será usado como nome de jogador.
- Não prometer recuperação entre dispositivos enquanto a vinculação não tiver sido concluída e verificada.
- Em dispositivos compartilhados, apresentar opção de sair e alertar que a sessão é pessoal.
- Um ID público isolado não autentica nem recupera uma conta.

### Ponto de atenção
O público inclui crianças. Antes de coletar e-mail ou outros dados pessoais diretamente de menores, definir o fluxo com responsável, minimização de dados, privacidade e obrigações legais aplicáveis. Uma alternativa é a vinculação e recuperação serem realizadas pelo responsável, sem expor esse contato no perfil da criança. Não coletar data de nascimento ou outros dados sem necessidade definida.

## 4. Primeira versão jogável — escopo mínimo

A primeira entrega não deve incluir ainda cruzamento, IA, ranking ou evolução. Ela deve provar que a conta e a coleção funcionam corretamente.

### Fluxo vertical
1. Tela inicial / ritual de entrada.
2. Criação de Guardião com nome de lista controlada.
3. Concessão de uma criatura inicial, uma única vez.
4. Bestiário com criaturas disponíveis e bloqueadas.
5. Adoção de uma criatura comum mediante custo de jogo, se a economia inicial estiver definida.
6. Página Meu Guardião com coleção e saldo.
7. Atualizar a página, fechar e reabrir o navegador: sessão e progresso continuam.
8. Vincular recuperação e testar retorno em outro navegador/dispositivo.
9. Regras impedem duplicação de recompensa e saldo negativo.

### Critérios de aceite
- Um jogador não consegue ler nem modificar dados privados de outro.
- Recarregar a página não duplica criatura ou recompensa.
- Repetir a mesma requisição não concede itens duas vezes.
- O cliente não consegue alterar saldo, raridade, atributos ou proprietário por DevTools.
- Falha parcial não debita moeda sem conceder a criatura, nem concede criatura sem registrar a operação.
- O fluxo de recuperação restaura a mesma conta, não cria uma conta vazia.
- Nenhuma informação de recuperação aparece no perfil público.

## 5. Organização de código sugerida

```
/
  index.html
  pages/
    bestiario.html
    guardiao.html
  assets/
    images/
    video/
  css/
    base.css
    components.css
    pages.css
  js/
    app.js
    config/
      firebase.example.js
    data/
      catalog.js
    services/
      auth-service.js
      guardian-service.js
      creature-service.js
    ui/
      navigation.js
      creature-card.js
      dialogs.js
  functions/
    src/
      index.js
      guardians/
      creatures/
      economy/
      shared/
    package.json
  firestore.rules
  firestore.indexes.json
  firebase.json
  docs/
```

A configuração real do Firebase não deve conter chaves privadas. O arquivo de exemplo documenta os campos públicos de configuração; segredos de servidor permanecem em configuração segura do ambiente.

## 6. Operações de backend para o MVP

- `createGuardian`: cria perfil e reserva nome com unicidade.
- `grantStarterCreature`: concessão única da criatura inicial.
- `adoptCreature`: verifica catálogo, disponibilidade, saldo e idempotência; registra instância e débito atomicamente.
- `getMyCollection`: retorna coleção do titular.
- `linkRecoveryMethod`: fluxo de vinculação/verificação do método de recuperação, usando o provedor de autenticação.

As operações devem validar identidade, payload, propriedade, estado, limite de frequência e versão da regra de jogo.

## 7. Esboço de regras Firestore

- Negar leitura/escrita por padrão.
- O titular pode ler o próprio perfil e coleção.
- O cliente não pode escrever diretamente em saldo, ledger, propriedade, raridade, atributos, experiência ou recompensas.
- Perfil público é uma projeção com campos permitidos, nunca o documento privado.
- Catálogo publicado é somente leitura para clientes.
- Escrita administrativa somente por ambiente confiável e identidade administrativa.
- Testar regras no Emulator Suite antes de conectar qualquer cliente real.

As regras definitivas serão escritas e testadas junto com cada função; este documento não substitui o arquivo executável de regras.

## 8. Ambientes e implantação

### Desenvolvimento local
- Código executado localmente.
- Firebase Emulator Suite para Auth, Firestore e Functions.
- Dados fictícios e contas de teste.

### Homologação
- Projeto Firebase separado do futuro projeto de produção, ou isolamento equivalente cuidadosamente configurado.
- Domínio de teste, sem indexação pública e sem dados pessoais reais.
- Testes de fluxo, segurança, responsividade e recuperação.

### Produção
- Projeto Firebase e domínio definitivos.
- Regras e índices revisados.
- Backup/exportação configurados.
- Checklist de publicação e plano de reversão.
- Nenhum segredo ou dado de teste publicado.

## 9. Backup e recuperação de dados

- GitHub guarda código e documentação; não substitui backup do Firestore.
- Configurar exportação agendada do Firestore para armazenamento adequado quando o banco entrar em produção.
- Documentar como restaurar e testar restauração periodicamente.
- Para alterações de esquema, criar migração versionada e reversível quando possível.
- Não considerar cache do navegador ou LocalStorage como backup.

## 10. Riscos e decisões pendentes antes da implementação

1. Fluxo de conta infantil e participação do responsável na recuperação.
2. Se o jogador pode iniciar anonimamente e vincular e-mail depois; validar o comportamento de vinculação e colisões de contas.
3. Nome público: unicidade global ou apenas por período/servidor; política de renomeação.
4. Criatura inicial e regras de concessão.
5. Valor inicial de moeda, custos e recompensas do MVP.
6. Privacidade padrão dos perfis.
7. Região, plano, limites e custos do Firebase.
8. Domínio de homologação e hospedagem final.

## 11. Próxima entrega técnica

Após validar as decisões de identidade e escopo, implementar apenas:
- estrutura inicial de pastas;
- configuração local e Firebase Emulator;
- regras Firestore mínimas;
- criação de Guardião;
- reserva de nome;
- concessão única da criatura inicial;
- leitura da coleção.

Adoção paga com moeda, quiz e demais mecânicas entram depois que a persistência e a recuperação estiverem comprovadas.


## 12. Implementação inicial registrada em `mvp/`

Foi criada uma área isolada da aplicação legada, com:
- `public/index.html`, `styles.css` e `app.js`: tela inicial do ritual de entrada.
- `public/firebase-config.example.js`: modelo de configuração web; o arquivo real é local e ignorado pelo Git.
- `functions/index.js`: funções callable para sugerir nomes, consultar o Guardião atual e criar a identidade.
- `firestore.rules`: nega escrita direta do cliente e restringe leitura de dados privados.
- `firebase.json`, `firestore.indexes.json`, `package.json` e `.gitignore`: base dos emuladores e desenvolvimento local.

### Limites conhecidos desta entrega

- A sessão anônima usa persistência local do Firebase Authentication; isso atende F5 e retorno no mesmo navegador enquanto os dados do navegador permanecerem disponíveis.
- Não existe ainda vinculação de e-mail nem recuperação em outro dispositivo.
- Não existe ainda inventário, moeda, adoção, criatura inicial, ranking, quizzes ou Caldeirão.
- O fluxo de nomes é fechado: o backend emite sugestões temporárias e só aceita uma delas para criar o Guardião.
- A criação de Guardião ainda precisa ser exercitada no Firebase Emulator Suite, incluindo testes concorrentes de nomes e regras Firestore.
- App Check, monitoramento, políticas de retenção e backup devem ser configurados antes de abrir a aplicação ao público.
- A região de Functions está configurada como `southamerica-east1`, sujeita à confirmação no projeto Firebase escolhido.

### Próxima validação

1. Criar projeto Firebase de desenvolvimento.
2. Conectar CLI e configurar `firebase-config.js` localmente.
3. Instalar dependências e executar Authentication, Firestore e Functions Emulator.
4. Testar criação, atualização de página e retorno de sessão.
5. Criar testes automatizados para regras e funções antes de ampliar o modelo.
