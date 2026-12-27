# BJJ Atlas
Calendário estático com globo em Canvas, busca em português e favoritos locais. Sem pacotes npm, chaves ou banco de dados. Abra dist/index.html ou execute python3 -m http.server 8000 -d dist.

## Publicação
[Calendário](https://tadrianonet.github.io/bjj-atlas/) · [Execuções do GitHub Actions](https://github.com/tadrianonet/bjj-atlas/actions)

Em Settings → Pages → Build and deployment, selecione GitHub Actions. Execute BJJ Atlas em Actions → Run workflow na branch main. O fluxo publica apenas dist/.

## Dados
Execute python3 update.py (Python 3.10+, apenas biblioteca padrão). O GitHub Actions agenda a mesma rotina a cada seis horas após configuração. Não há atualização em tempo real.
IBJJF e CBJJ usam JSON, AJP usa dados estruturados da página e AGF usa HTML. Agenda manual em extras.json. A saída para o site fica em dist/events.js e a exportação em dist/events.json.
A chave comum entre IBJJF e CBJJ é o slug. Outras fontes usam seus próprios IDs ou URLs. Nomes parecidos entre plataformas diferentes ainda exigem revisão manual. Datas e modalidades inferidas devem ser confirmadas no edital. A AGF fica sem modalidade quando o título não especifica.
Em caso de erro, o coletor usa a última resposta válida daquela fonte no cache disponível. O cache do Actions pode expirar, voltando à cópia incluída no repositório. Verifique os logs e as datas no rodapé da agenda. Uma resposta parcial válida pode reduzir a cobertura. O script não atualiza páginas já hospedadas fora desse workflow.
As páginas de terceiros podem mudar ou restringir acesso. Confira permissões de uso antes da publicação. Não há login nem contorno de bloqueios. O diretório e as coordenadas dos marcadores são estáticos. Natural Earth via QGIS e Manrope sob OFL.
