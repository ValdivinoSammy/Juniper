# Honkai Jun Rail

Abra a pasta Honkai-Jun-Rail no VS Code. Use Node.js 24 e execute `npm ci` na primeira vez.

- `npm run dev` inicia o Vite em http://127.0.0.1:5173/ com atualização automática. Se o servidor estiver parado, F5 no VS Code também inicia o Vite e abre o Chrome.
- `npm test` executa os testes.
- `npm run build` verifica os tipos e gera o site em dist. Edite os arquivos de src, pois o build substitui dist.
- `npm run preview` serve o último build localmente. A publicação continua separada.

Segure Entrar por 1,8 segundo com mouse, toque, Enter ou espaço. A viagem dura cerca de 7 segundos. A preferência de redução de movimento do sistema pula a viagem. A trilha começa automaticamente quando o navegador permite ou após a primeira interação. O botão de som está disponível nas duas telas.

## Código

- src/App.tsx controla a navegação e as transições com Motion.
- src/screens/Home contém a tela inicial e o logotipo.
- src/screens/Banners contém a tela provisória.
- src/components/Space.tsx controla o Canvas. Em scene.ts, journey desenha a viagem e express desenha o trem.
- src/hooks/useSound.ts controla o áudio.

Planet Kosmos © Mads Rydahl, [The Planet](http://www.planet.dk/). Consulte public/fonts/planet-kosmos/readme.txt para os termos de uso comercial.

