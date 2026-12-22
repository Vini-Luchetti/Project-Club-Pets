# Clube do Corvo — MVP

Esta pasta contém a nova aplicação, separada do site legado na raiz do repositório.

## Estado atual

- Frontend mínimo com Firebase Authentication anônimo.
- Sessão persistida pelo SDK no navegador.
- Criação e consulta de identidade de Guardião no backend.
- Firestore com regras restritivas e escrita de dados críticos somente pelo backend.
- Emuladores locais de Authentication, Firestore e Functions configurados.
- Testes unitários do domínio e testes automatizados das regras do Firestore.
- Motor de nomes compostos integrado ao novo fluxo de cadastro: cinco sugestões estruturadas, validação no backend, reserva transacional do nome completo e Guardian ID interno separado do UID e do código público.
- Fluxo inicial de vinculação de e-mail por link mágico implementado no frontend, usando linkWithCredential para preservar a conta anônima e o UID atual. A validação local com o Auth Emulator ainda precisa ser executada.
- Plano de identidade e segurança: `../docs/PLANO_IDENTIDADE_E_SEGURANCA.md`.

O projeto Firebase `clube-do-corvo` já foi criado. A configuração web local fica em `public/firebase-config.js`, ignorada pelo Git. Cada ambiente de desenvolvimento precisa configurar seu próprio arquivo a partir de `public/firebase-config.example.js`.

## Requisitos

- Node.js 22 (runtime configurado para Cloud Functions).
- Firebase CLI.
- Dependências npm instaladas em `mvp/` e `mvp/functions/`.

## Preparação local

1. Se ainda não existir, copie `public/firebase-config.example.js` para `public/firebase-config.js` e preencha a configuração web do projeto.
2. Execute `npm install` na raiz `mvp/`.
3. Execute `npm install` em `mvp/functions/` (ou `npm run install:functions` a partir de `mvp/`).
4. Execute `npm test` dentro de `mvp/functions/` para validar os testes unitários.
5. Execute `npm run emulators:persistent` na raiz `mvp/` para iniciar Authentication, Firestore e Functions Emulator com persistência local.
6. Em outro terminal, execute `npm run test:rules` na raiz `mvp/` para testar as regras contra o Firestore Emulator.
7. Em outro terminal, execute `npm run dev`.
8. Abra o endereço informado pelo servidor local.

## Teste local do vínculo de e-mail

1. Mantenha os três processos em execução: Firebase Emulators, servidor Web e, quando necessário, testes.
2. No Firebase Authentication Emulator, habilite/valide o método de link por e-mail se a interface do emulador exigir.
3. Abra o Clube no mesmo navegador e perfil que contém o Guardião atual.
4. Informe um endereço de teste no painel **Proteja seu Guardião** e solicite o link.
5. O Auth Emulator não envia e-mails reais: ele imprime o link de ação no terminal em que os emuladores foram iniciados.
6. Copie o link e abra-o no mesmo navegador e perfil. A aplicação só vincula o e-mail se encontrar a sessão anônima original e o UID pendente correspondente.
7. Confirme que o UID e o Guardian ID permaneceram iguais e que o painel passou a indicar conta protegida.

Não teste recuperação em outro navegador nesta etapa. O fluxo de recuperação independente será implementado depois da validação do vínculo inicial. Se o e-mail já estiver associado a outra conta, a aplicação não troca de usuário nem sobrescreve o Guardião.

## Observações de segurança

- Firebase Auth UID, Guardian ID e eventual código público de localização são conceitos distintos.
- O cliente não pode gravar diretamente documentos de Guardião ou carteira.
- As Functions validam a sessão autenticada e executam operações privilegiadas no servidor.
- O cadastro novo utiliza nomes compostos. O fluxo legado permanece no backend temporariamente para compatibilidade.
- O fluxo de e-mail por link está em fase de teste local; login Google, recuperação entre dispositivos, exclusão de conta, coleção, adoção, saldo, trocas e ranking ainda não estão implementados.
- A sessão anônima persiste no navegador atual, mas não equivale a recuperação entre dispositivos. O vínculo de e-mail transforma a mesma identidade anônima em conta autenticável sem criar outro Guardião.
- A sessão e o vínculo devem ser validados no Auth Emulator antes de habilitar o método no projeto de produção.

## Região

As Functions estão configuradas para `southamerica-east1` (São Paulo). A implantação em produção exige revisão de configuração, segurança, custos e autorização explícita.
