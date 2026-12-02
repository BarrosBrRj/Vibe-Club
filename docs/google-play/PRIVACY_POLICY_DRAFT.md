# Política de Privacidade — Vibe Clube (rascunho para revisão)

> **Não publicar ainda.** Este documento é um rascunho técnico. Antes de disponibilizar na Google Play, o titular precisa preencher os campos marcados e confirmar os fluxos de dados e os contratos dos serviços externos usados na versão final.

**Última revisão técnica:** 2 de dezembro de 2026  
**Aplicativo:** Vibe Clube  
**Identificador Android planejado:** `br.com.vibeclube.app`  
**Responsável pelo tratamento:** [NOME/RAZÃO SOCIAL DO DESENVOLVEDOR]  
**Contato de privacidade:** [E-MAIL DE CONTATO VÁLIDO]  
**Endereço público desta política:** [URL HTTPS DEFINITIVA]

## 1. Informações que podem ser tratadas

Dependendo das funções utilizadas, o Vibe Clube pode tratar:
- Dados de cadastro e perfil informados pelo usuário, como nome, nome de usuário, e-mail, cidade, biografia, interesses, foto e imagem de capa.
- Conteúdo criado pelo usuário, como publicações, comentários, fotos, vídeos, recados, depoimentos, mensagens, comunidades e anúncios do Marketplace.
- Preferências e dados de uso necessários às funções do aplicativo, como configurações, notificações, itens salvos e interações.
- Dados recebidos do provedor de autenticação quando o usuário escolhe entrar com Google, como identificador da conta, nome, e-mail e foto de perfil disponibilizados pelo Google/Firebase.

## 2. Onde os dados são armazenados e serviços externos

A implementação web atual mantém parte do estado do aplicativo no armazenamento local do navegador/dispositivo. O código também contém integrações opcionais ou acionadas por funcionalidades:
- **Firebase Authentication / Google Sign-In:** autenticação quando o usuário escolhe entrar com Google.
- **Cloudinary:** envio de fotos, GIFs ou vídeos quando o usuário configura e utiliza essa integração.
- **GIPHY:** pesquisa de GIFs quando uma chave de API é configurada e a função é utilizada.
- **Google Gemini API:** recursos de IA quando habilitados e configurados no ambiente de execução.

A presença de uma integração no código não significa que todos os dados sejam enviados a ela em todos os usos. O titular deve confirmar quais integrações estarão ativas na versão publicada, quais dados cada uma recebe e quais configurações de retenção se aplicam.

## 3. Finalidades

Os dados são utilizados para oferecer as funções escolhidas pelo usuário, manter o perfil e o conteúdo, permitir interações sociais, operar o chat e o Marketplace, proteger a comunidade, autenticar o acesso e prestar suporte.

## 4. Compartilhamento

Os dados podem ser enviados aos provedores externos acima somente quando a função correspondente for utilizada ou estiver habilitada. O Vibe Clube não deve vender dados pessoais. O titular precisa revisar os contratos, configurações e políticas dos provedores antes da publicação.

## 5. Conteúdo público e privado

Publicações, fotos, comentários, recados, informações de perfil e anúncios podem ser exibidos a outros usuários conforme as opções de privacidade apresentadas no aplicativo. O usuário deve evitar publicar informações sensíveis. Mensagens e conteúdos restritos não devem ser descritos como públicos; a implementação e as regras efetivas precisam ser testadas antes do lançamento.

## 6. Armazenamento, segurança e retenção

O aplicativo utiliza armazenamento local no navegador/dispositivo para parte dos dados. Dados enviados a serviços externos ficam sujeitos também às políticas e prazos desses provedores. O titular deve definir e documentar os prazos de retenção, os procedimentos de backup e a forma de exclusão de conteúdo hospedado externamente.

A versão Android deve ser distribuída por conexão HTTPS e manter somente as permissões necessárias às funções efetivamente utilizadas.

## 7. Direitos e exclusão de dados

Para solicitar acesso, correção ou exclusão de dados, entre em contato pelo endereço indicado nesta política: [E-MAIL DE PRIVACIDADE].

**Antes de publicar:** implementar e testar um processo de exclusão de conta e dos dados associados, inclusive nos serviços externos que armazenarem conteúdo. Limpar o armazenamento local do navegador não equivale necessariamente a excluir uma conta ou arquivos enviados a provedores externos.

## 8. Crianças e adolescentes

O titular deve definir a faixa etária e as regras de acesso considerando as funções sociais, chat, conteúdo gerado por usuários e Encontros. A classificação e as restrições finais devem corresponder ao questionário da Google Play e à legislação aplicável.

## 9. Alterações nesta política

Esta política poderá ser atualizada quando houver mudanças relevantes no aplicativo ou nos serviços utilizados. A data da última atualização deverá ser mantida no início do documento.

## 10. Contato

Responsável: [NOME/RAZÃO SOCIAL]  
E-mail: [E-MAIL DE CONTATO]  
País: Brasil

---

## Pendências obrigatórias para aprovação do titular
1. Informar nome/razão social e e-mail público de contato.
2. Confirmar quais integrações (Firebase, Cloudinary, GIPHY e Gemini) estarão ativas na versão Android.
3. Mapear dados efetivamente transmitidos por cada função e preencher a declaração Data safety da Play Console.
4. Implementar e testar exclusão de conta e exclusão dos dados nos provedores externos.
5. Publicar esta política em URL HTTPS estável e acessível sem login.
6. Solicitar revisão jurídica/privacidade antes do lançamento.
