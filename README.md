# Consulta Brasil

Consulta de endereço pelo CEP, feriados nacionais e cidades pelo DDD, com dados
reais da [BrasilAPI](https://brasilapi.com.br/docs). HTML, CSS e JavaScript puros:
não precisa de npm nem de build.

## Publicar no GitHub Pages (gratuito)

1. No GitHub, crie um repositório **público** (ex.: `consulta-brasil`).
2. Envie os 3 arquivos desta pasta para a **raiz** do repositório
   (`index.html`, `script.js`, `style.css`), pelo botão **Add file > Upload files**
   ou pelo terminal:

   ```
   git init
   git add index.html script.js style.css README.md
   git commit -m "Consulta Brasil"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/consulta-brasil.git
   git push -u origin main
   ```

3. No repositório: **Settings > Pages > Source: Deploy from a branch**,
   branch **main**, pasta **/ (root)**, **Save**.
4. Aguarde a publicação (aba **Actions** mostra o andamento) e abra
   `https://SEU-USUARIO.github.io/consulta-brasil/`.

## Testar depois de publicar

- CEP `01310-100` → Avenida Paulista, Bela Vista - São Paulo/SP
- Ano `2026` → lista de feriados nacionais
- DDD `11` → cidades de SP
- DevTools (F12) > **Console**: sem erros em vermelho ao abrir a página.
- DevTools > **Network**: as chamadas para `brasilapi.com.br` com status 200.

## Por que já está pronto para deploy

- Usa a API real (`https://brasilapi.com.br/api`): sem mock e sem `localhost`.
- Tudo em `https://`: nada de *mixed content*.
- Caminhos relativos (`style.css`, `script.js`): funcionam dentro de `/consulta-brasil/`.
- axios com versão fixa e `integrity` (SRI).
- Nenhuma chave de API ou senha no código (a BrasilAPI é pública e não pede chave).

Observação (02/12/2026): a BrasilAPI respondeu 404 para o CEP `01001-000`
(Praça da Sé) nos testes; por isso o exemplo agora é `01310-100`.
