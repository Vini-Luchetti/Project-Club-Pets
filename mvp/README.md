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
- Vínculo de e-mail por link mágico implementado com `linkWithCredential`, preservando a conta anônima e o UID.
- Recuperação em outro navegador implementada com `signInWithEmailLink`: o usuário confirma o e-mail vinculado e a aplicação consulta o Guardião existente. Não cria Guardião novo durante a recuperação.
- A autenticação anônima é adiada até o visitante escolher criar um Guardião. A tela de recuperação não cria uma conta anônima intermediária, evitando novos registros órfãos no Authentication.
- Quando um link de recuperação é detectado, a criação de Guardião fica suspensa até a conclusão do fluxo; o botão de cadastro também valida o link ativo antes de qualquer criação.
- O retorno do link de vínculo inicial é processado somente quando o UID anônimo atual corresponde ao UID salvo no início do vínculo; links de recuperação em outro navegador seguem um caminho separado.
- Contas anônimas históricas já existentes não são apagadas automaticamente. A conta de teste misteriosa deve ser preservada; limpeza de contas não faz parte desta rodada.
- Plano de identidade e segurança: `../docs/PLANO_IDENTIDADE_E_SEGURANCA.md`.

O projeto Firebase `clube-do-corvo` já foi criado. A configuração web local fica em `public/firebase-config.js`, ignorada pelo Git. Cada ambiente de desenvolvimento precisa configurar seu próprio arquivo a partir de `public/firebase-config.example.js`.

## Preparação local

1. Se ainda não existir, copie `public/firebase-config.example.js` para `public/firebase-config.js` e preencha a configuração web do projeto.
2. Execute `npm install` na raiz `mvp/`.
3. Execute `npm install` em `mvp/functions/` (ou `npm run install:functions` a partir de `mvp/`).
4. Execute `npm test` dentro de `mvp/functions/` para validar os testes unitários.
5. Execute `npm run emulators:persistent` na raiz `mvp/` para iniciar Authentication, Firestore e Functions Emulator com persistência local.
6. Em outro terminal, execute `npm run test:rules` na raiz `mvp/` para testar as regras contra o Firestore Emulator.
7. Em outro terminal, execute `npm run dev`.
8. Abra o endereço informado pelo servidor local.

## Teste local de recuperação em outro navegador

1. Preserve o navegador original com o Guardião Corvus Rex vinculado. Não limpe os dados dele.
2. Abra outro navegador ou uma janela privada limpa e acesse o mesmo endereço local do servidor Web.
3. A tela de entrada não cria uma conta anônima automaticamente. Selecione a recuperação; não crie um Guardião novo.
4. No painel **Já tem um Guardião?**, informe o e-mail vinculado e solicite um link de recuperação.
5. O Auth Emulator não envia e-mails reais: copie o novo link de ação exibido no terminal dos Firebase Emulators.
6. Abra o link no mesmo navegador secundário em que a solicitação foi feita.
7. Informe o e-mail novamente se solicitado e clique em **Confirmar e recuperar Guardião**.
8. Confirme que o perfil exibido é Corvus Rex e que o Guardian ID é o mesmo do navegador original.

O link de vinculação inicial é de uso único e não deve ser reutilizado para recuperação. A recuperação exige um novo link. Se o navegador secundário já tiver um Guardião próprio, a aplicação bloqueia a substituição automática. Se o e-mail autenticar sem encontrar um Guardião correspondente, a aplicação encerra a sessão e não cria uma identidade nova.

## Roteiro de testes

Consulte `../docs/ROTEIRO_TESTES_AUTENTICACAO.md` para a matriz de testes automatizados e manuais, incluindo preservação das contas de teste.

## Observações de segurança

- Firebase Auth UID, Guardian ID e eventual código público de localização são conceitos distintos.
- O cliente não pode gravar diretamente documentos de Guardião ou carteira.
- As Functions validam a sessão autenticada e executam operações privilegiadas no servidor.
- O cadastro novo utiliza nomes compostos. O fluxo legado permanece no backend temporariamente para compatibilidade.
- O login Google, exclusão de conta, coleção, adoção, saldo, trocas e ranking ainda não estão implementados.
- A sessão anônima só é criada quando o visitante escolhe criar um Guardião. Ela persiste no navegador atual, mas não equivale a recuperação entre dispositivos. O vínculo de e-mail transforma a mesma identidade anônima em conta autenticável sem criar outro Guardião.
- A sessão e o vínculo devem ser validados no Auth Emulator antes de habilitar o método no projeto de produção.

## Região

As Functions estão configuradas para `southamerica-east1` (São Paulo). A implantação em produção exige revisão de configuração, segurança, custos e autorização explícita.
