# Vibe Clube — checklist de publicação Android

## Preparação no repositório
- [x] Interface da branch preparada para 2D: removido o cenário 3D de fundo e o palco 3D da Home/Feed; mantidos Feed, Comunidades, Arcade, Encontros, Marketplace e demais módulos.
- [x] Identidade visual aplicada: vinho escuro, ônix e rosé.
- [x] Build web e TypeScript validados no GitHub Actions (execução associada ao commit `d92dbad`).
- [x] Projeto Vercel `vibe-clube` conectado ao repositório para previews.
- [x] Branch de preparação separada: `release/google-play-2d`
- [x] Identificador Android definido: `br.com.vibeclube.app`
- [x] Capacitor configurado para gerar o projeto Android no CI
- [x] Workflow de validação TypeScript + build web
- [x] Workflow manual/tag para gerar AAB assinado usando GitHub Secrets
- [ ] Gerar e conferir os ícones nativos Android e telas de abertura a partir da arte oficial do PWA.
- [ ] Executar o workflow Android com uma keystore real.
- [ ] Instalar e testar o AAB em aparelho Android físico
- [ ] Adaptar/testar Google Sign-In nativo: o código atual usa Firebase `signInWithPopup`, que precisa de solução própria para WebView Android.
- [ ] Confirmar login Google no APK/AAB instalado e cadastrar SHA-1/SHA-256 da chave de upload e da chave Play App Signing no Firebase.

## GitHub Actions Secrets necessários
Cadastre estes quatro secrets nas configurações do repositório, sem colocar os valores em arquivos:
- `ANDROID_KEYSTORE_BASE64`: arquivo .jks codificado em Base64
- `ANDROID_KEYSTORE_PASSWORD`: senha da keystore
- `ANDROID_KEY_ALIAS`: alias da chave de upload
- `ANDROID_KEY_PASSWORD`: senha da chave

A keystore e as senhas não devem ser commitadas nem enviadas em mensagens.

## Google Play Console
- Criar/confirmar a ficha do app e a conta de desenvolvedor.
- Ativar Play App Signing e guardar a chave de upload com segurança.
- Preencher Data safety, classificação etária, público-alvo e declarações de anúncios.
- Informar URL pública e funcional da política de privacidade.
- Fornecer ícone 512×512, feature graphic 1024×500 e capturas de tela reais.
- Fazer teste interno/fechado antes de solicitar produção.

## Firebase / Google Sign-In
- Confirmar domínios web autorizados no Firebase Authentication.
- Ativar o provedor Google.
- Após gerar a keystore, cadastrar SHA-1 e SHA-256 no Firebase.
- Baixar novamente google-services.json se o fluxo nativo exigir configuração Android.
- Testar login Google em dispositivo físico; build web não comprova login nativo.

## Observações
O workflow gera o projeto Android a partir do Capacitor no runner do GitHub Actions. A compilação AAB assinada depende dos quatro secrets e da keystore válida do titular. Nenhum segredo deve ser armazenado no Git.
