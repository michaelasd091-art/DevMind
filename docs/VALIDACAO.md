# DevMind 1.3.0 em desenvolvimento

A base foi a revisão `08bd6fb` da branch principal, com o site e o fluxo de publicação da versão anterior. O JSON do repositório foi comparado byte a byte com o anexo. O PDF de lições ficou fora do pacote. Não houve implantação em produção, criação de projeto hospedado ou publicação de release.

## Catálogo e navegador

| Verificação | Resultado |
| --- | --- |
| `npm run build` | Compilação de produção concluída, incluindo a lista de recursos para o cache offline. O empacotador emitiu avisos de tamanho e de diretivas de módulos. |
| `npm run test:catalog` | 18 lições preservadas e 400 novas em 46 trilhas no total, três projetos originais e 40 atividades finais. Foram conferidas as 800 perguntas novas, as entradas inferidas e a ordem dos pares de saídas. |
| `npm run test:workers` | Chromium com os executores do projeto. Todos os 600 programas Python e 600 JavaScript produziram a saída esperada. Os sete casos extras passaram, incluindo linhas em branco, Unicode, None, undefined e tentativas de acesso a armazenamento ou APIs do navegador. |
| `npm test`, `npm run test:ide`, `npm run test:mobile` | Fluxos de início, editor, recuperação do último código aprovado, erros, projetos, laboratório, análise local de conversas fictícias e orientador passaram em Chromium. |
| `npm run test:curriculum` | Progresso legado de 0 e 17, projeto e rascunhos. DM-001, DM-120, DM-200, DM-201 e DM-400 passaram por erro, acerto, segunda questão e reabertura. Conferidos também pista antes da tentativa, XP, revisão, recarga offline e largura da página em 360, 390 e 820 px. |
| `python3 -B test_python.py` | Seis testes aprovados, incluindo orientação para as 400 novas lições e recomendação para perfil antigo. |

A comparação dos programas usa `tests: []` e as saídas textuais fornecidas, sem normalizar espaços. Em Python é retirada apenas a quebra final do print. O teste usa um worker Python novo a cada lote de até 100 programas, com escopo de exercício novo em cada execução. O aplicativo cria um worker por execução do aluno. Em JavaScript o teste usa um worker por programa.

## Serviços locais reais

Foi criado um PostgreSQL 19 beta descartável, com serviços locais Supabase Auth (GoTrue), PostgREST e Mailpit. A pilha completa do CLI em Docker não coube no ambiente. Para executar os testes, os serviços foram iniciados separadamente em loopback, com proxy de desenvolvimento, papéis locais e função `auth.uid()` compatível com os claims da API. A migration foi aplicada ao banco novo. `supabase config validate` passou com o CLI 3.8.0. A configuração do CLI indica PostgreSQL 17 para uma instalação padrão, que não foi executada aqui.

- `supabase/tests/auth.mjs` exercitou cadastro, reenvio, confirmação, entrada, saída, recuperação, mudança de senha, renovação e leitura da segunda sessão. O visitante e a outra conta não tiveram acesso aos dados do titular. As verificações abrangeram leitura, escrita direta, vínculo de arquivo, proprietário da RPC, repetição e versão desatualizada. Duas tentativas da mesma atividade em sessões diferentes resultaram em uma conclusão e 100 XP.
- `supabase/tests/devices.mjs` usou dois contextos independentes de Chromium com os serviços locais. A importação foi explícita. O teste desconectou uma sessão, produziu edições concorrentes, preservou as duas cópias, saiu com fila pendente, entrou em outra conta sem o rascunho anterior e recuperou a pendência da conta original depois da recarga.
- `supabase/tests/lifecycle.mjs` usou tokens de teste de curta duração. Testou expiração real, renovação, recusa sem confirmação ou com senha incorreta, exclusão e recusa da renovação posterior. O handler da Edge Function foi chamado diretamente com o SDK e Auth local. O gateway Deno e a entrega de e-mails pela internet não foram testados.

## Simulações

`npm run test:db` aplicou a migration também em PostgreSQL via PGlite, simulando o esquema de autenticação e os papéis para testar RLS, vínculos compostos, rejeição de XP arbitrário, idempotência e exclusão em cascata. O teste de fila usou armazenamento e RPC simulados para reproduzir perda da resposta após gravação, reinício, reenvio, importação repetida, preservação do nome remoto, backup inválido e edição de arquivo removido.

## APK e limites

Compilado com o SDK 35 e a chave local existente. A assinatura v3 e o alinhamento foram verificados. O certificado coincide com o APK 1.1.0 disponível localmente. Não foi confirmada a compatibilidade de assinatura com o APK publicado em 1.2.0.

- `python3 android/verify.py ../DevMind-1.3.0.apk` confirmou os 35 recursos do build e os 400 UIDs. A busca por padrões de credenciais no pacote e nos logs de teste examinados não encontrou segredos. Essa busca não equivale a auditoria de segurança.
- O teste móvel foi executado também em Chromium com `APK_ASSETS` apontando para os arquivos extraídos, origem local simulada e rede externa bloqueada.
- O APK entregue funciona como visitante, sem projeto remoto configurado. Login e sincronização foram exercitados na web em ambiente local. Não houve instalação em emulador nem aparelho físico. Permanecem para validação no Android o WebView real, o seletor nativo de backup, a instalação sobre versões anteriores e a integração com um ambiente HTTPS de homologação.

Consulte [o guia de estudo e compilação](GUIA.md) e [as instruções do banco](../supabase/README.md).
