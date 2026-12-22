# Roteiro de testes — autenticação e identidade

Este roteiro valida o MVP no Firebase Emulator Suite. Os testes não autorizam deploy nem alteram o projeto Firebase de produção.

## Regras de preservação

- Não usar **Clear all data** no Emulator Suite.
- Não excluir usuários manualmente no Authentication Emulator.
- Não apagar `.emulator-data/`.
- A conta anônima antiga criada durante os testes do Brave deve permanecer preservada como conta histórica/misteriosa. Ela não será limpa automaticamente.
- O Guardião principal de teste é Corvus Rex. Anotar e comparar seu Guardian ID; não criar outro para substituir esse.

## Testes automatizados locais

Na pasta `mvp/`:

```powershell
npm run test:rules
```

Na pasta `mvp/functions/`:

```powershell
npm test
```

Critério: todos os testes passam, sem falhas. Mensagens `PERMISSION_DENIED` esperadas durante testes negativos das regras não significam falha quando o resumo final indicar `fail 0`.

## Matriz manual entre navegadores

### A. Vínculo inicial — navegador que contém Corvus Rex

1. Abrir o navegador original onde Corvus Rex já está protegido.
2. Confirmar nome, Guardian ID e e-mail exibido.
3. Não solicitar novo vínculo se o perfil já indicar conta protegida.

Esperado: a identidade e o UID do Guardião permanecem os mesmos.

### B. Recuperação em navegador sem Guardião

1. Abrir um navegador/perfil limpo.
2. Acessar o app local.
3. Solicitar recuperação com o e-mail vinculado.
4. Copiar o link mais recente do terminal do Auth Emulator e abri-lo nesse mesmo navegador.
5. Confirmar a recuperação.

Esperado: aparece Corvus Rex com o mesmo Guardian ID. A recuperação não cria um Guardião novo nem uma sessão anônima intermediária. Enquanto o link de recuperação estiver ativo, a criação de outro Guardião fica bloqueada.

### C. Link reutilizado ou expirado

1. Depois de concluir uma recuperação, tentar abrir novamente o mesmo link.

Esperado: o Firebase rejeita o código já utilizado/expirado; o app não cria nem substitui Guardiões.

### D. E-mail incorreto

1. Solicitar link para o e-mail vinculado.
2. Na confirmação, informar um e-mail diferente.

Esperado: autenticação não é concluída; nenhuma identidade é substituída.

### E. Navegador que já possui outro Guardião

1. Usar um perfil que já tenha um Guardião próprio.
2. Tentar iniciar a recuperação de Corvus Rex nesse perfil.

Esperado: o app bloqueia a substituição automática e mantém o Guardião local.

### F. Link sem Guardião associado

Esse cenário deve ser feito somente com uma conta de teste descartável, nunca com Corvus Rex nem com a conta misteriosa preservada.

Esperado: se o e-mail autenticar mas não houver documento de Guardião associado, o app encerra a sessão e informa que não encontrou identidade. Não cria um Guardião automaticamente.

## Registro de evidências

Para cada teste, registrar:
- navegador/perfil utilizado;
- resultado esperado e resultado observado;
- Guardian ID exibido (quando houver);
- mensagem apresentada;
- print do resultado, ocultando dados pessoais que não sejam necessários.

## Limites desta rodada

Esta rodada valida o fluxo de identidade no emulador. Não valida ainda login Google, entrega real de e-mail, App Check, regras de produção, abuso de endpoints, moderação, exclusão de conta ou recuperação após perda de todos os fatores de acesso. Esses itens terão rodadas próprias antes de qualquer lançamento público.
