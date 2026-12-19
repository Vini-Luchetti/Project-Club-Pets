# Clube do Corvo — MVP

Esta pasta contém a nova aplicação, separada do site legado na raiz do repositório.

## Estado atual

- Frontend mínimo com Firebase Authentication anônimo.
- Sessão persistida pelo SDK no navegador.
- Criação de identidade de Guardião no backend.
- Sugestão de nomes a partir de vocabulário fechado.
- Firestore com regras de leitura restritas e escrita de jogo somente pelo backend.
- Emuladores locais configurados.
- Testes unitários do domínio de nomes com `node:test`.
- Testes automatizados das regras do Firestore com o Emulator Suite.

Ainda não há projeto Firebase conectado nem credenciais reais. A aplicação exibirá instruções até que `public/firebase-config.js` seja criado a partir do modelo.

## Requisitos

- Node.js 20 ou superior.
- Firebase CLI.
- Projeto Firebase (a criar posteriormente).

## Preparação local

1. Copie `public/firebase-config.example.js` para `public/firebase-config.js`.
2. Preencha a configuração web do projeto Firebase.
3. Execute `npm install` na raiz `mvp/`.
4. Entre em `mvp/functions/` e execute `npm install` (ou use `npm run install:functions` a partir de `mvp/`).
5. Execute `npm install` na raiz `mvp/` para instalar também as dependências dos testes de regras.
6. Execute `npm test` dentro de `mvp/functions/` para validar as regras básicas de nomes.
7. Execute `npm run emulators` na raiz `mvp/` para iniciar Authentication, Firestore e Functions Emulator.
8. Em outro terminal, execute `npm run test:rules` na raiz `mvp/` para testar as regras contra o Firestore Emulator.
9. Em outro terminal, execute `npm run dev`.
10. Abra o endereço informado pelo servidor local.

O arquivo `firebase-config.js` é ignorado pelo Git. Nunca coloque credenciais administrativas ou chaves privadas nele.

## Observações de segurança

- O ID de autenticação é interno; o ID público do Guardião é separado.
- O cliente não pode gravar diretamente documentos de Guardião ou carteira.
- A função callable valida o usuário autenticado e cria a identidade no servidor.
- O MVP ainda não implementa e-mail de recuperação, coleção, adoção, saldo ou ranking.
- A recuperação entre dispositivos só estará disponível depois que um método de autenticação permanente for vinculado e verificado.

## Região

As Functions foram preparadas para `southamerica-east1` (São Paulo). Confirmar disponibilidade e configuração no projeto Firebase antes de implantar.
