# my training — primeira versão

## Como testar e instalar
Este projeto é um aplicativo web instalável (PWA). Para instalar no iPhone ou Android, os arquivos precisam estar publicados em um endereço HTTPS.

1. Extraia o ZIP.
2. Publique o conteúdo da pasta `my_training` em uma hospedagem estática HTTPS, como Netlify ou GitHub Pages.
3. Abra o endereço publicado no Safari do iPhone.
4. Toque em Compartilhar → Adicionar à Tela de Início → Adicionar.
5. No Android, abra no Chrome e use Instalar aplicativo / Adicionar à tela inicial.

## Recursos
- Fichas editáveis e exercícios
- Marcação de exercícios concluídos
- Registro de cargas e histórico
- Cronômetro de descanso
- Fotos de evolução física
- Gráficos simples de progresso
- Importação de treino por foto com OCR e revisão manual
- Preferências de lembrete
- Exportação de backup JSON

## Importação por foto
A leitura usa Tesseract.js carregado por CDN e precisa de internet. A qualidade da foto influencia o reconhecimento. O OCR pode errar nomes, séries e repetições; revise os campos antes de confirmar. A leitura ocorre no navegador e o app não envia a foto para um servidor próprio.

## Limitações desta versão
- Os dados ficam armazenados localmente no navegador/aparelho.
- Não há conta nem sincronização entre dispositivos.
- Notificações no navegador dependem de permissões e suporte do sistema; lembretes confiáveis mesmo com o app fechado exigem uma etapa adicional com notificações nativas/push.
- Esta é uma PWA, não um pacote publicado na App Store ou Google Play.
