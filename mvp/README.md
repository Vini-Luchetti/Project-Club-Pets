# Clube do Corvo — MVP

Esta pasta contém a nova aplicação, separada do site legado na raiz do repositório.

## Estado atual

- Frontend mínimo com Firebase Authentication anônimo.
- Sessão persistida pelo SDK no navegador.
- Criação e consulta de identidade de Guardião no backend.
- Firestore com regras restritivas e escrita de dados críticos somente pelo backend.
- Emuladores locais de Authentication, Firestore e Functions configurados.
- Testes unitários do domínio e testes automatizados das regras do Firestore.
- Motor de nomes compostos integrado ao novo fluxo de cadastro: cinco sugestões estruturadas, validação no backend, reserva transacional do nome completo e Guardian ID interno separado do UID e do código público. O fluxo legado permanece disponível para compatibilidade.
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
5. Execute `npm run emulators` na raiz `mvp/` para iniciar Authentication, Firestore e Functions Emulator.
6. Em outro terminal, execute `npm run test:rules` na raiz `mvp/` para testar as regras contra o Firestore Emulator.
7. Em outro terminal, execute `npm run dev`.
8. Abra o endereço informado pelo servidor local.

O arquivo `firebase-config.js` é ignorado pelo Git. Nunca coloque credenciais administrativas ou chaves privadas nele.

## Observações de segurança

- Firebase Auth UID, Guardian ID e eventual código público de localização são conceitos distintos.
- O cliente não pode gravar diretamente documentos de Guardião ou carteira.
- As Functions validam a sessão autenticada e executam operações privilegiadas no servidor.
- O cadastro novo utiliza nomes compostos. O fluxo legado permanece no backend temporariamente para compatibilidade. A integração precisa ser validada localmente antes de qualquer homologação.
- E-mail por link, Google, exclusão de conta, coleção, adoção, saldo, trocas e ranking ainda não estão implementados.
- A sessão anônima persiste no navegador atual, mas não equivale a recuperação entre dispositivos. Para isso, será necessário vincular e verificar um método permanente de autenticação.

## Região

As Functions estão configuradas para `southamerica-east1` (São Paulo). A implantação em produção exige revisão de configuração, segurança, custos e autorização explícita.
