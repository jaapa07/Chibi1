# Molengo

Jogo 3D chibi toon de navegador. **Gênero: plataforma de desenho com evolução.** Você desenha o corpo do herói, o traço infla em massinha e a forma vira a física.

## Rodar

    python3 -m http.server 8123

Abra http://localhost:8123. Não há etapa de build nem instalação; o three.js está em `vendor/`.

## Regras do mundo

| Corpo desenhado | O que faz |
|---|---|
| Alto | escala muros |
| Largo | plana, boia, pisa em pregos |
| Redondo | rola e quebra tijolos |
| Pequeno | passa em frestas e fura chão rachado |

- **Massa constante:** desenho maior fica mais fino, desenho menor fica mais gordo.
- **Desenho no ar:** o tempo quase para enquanto você risca, então dá para trocar de corpo no meio da queda.
- **Moldes:** coração, estrela, lua e gato abrem as portas quando a silhueta combina.
- **Evolução pelo uso:** a cada porta o herói evolui na linhagem que você mais usou (chifres, asas, espinhos ou faíscas).
- **Time:** Guerreiro pula mais, Ninja pula duas vezes, Cavaleira pisa em pregos, Engenheiro quebra tudo, Maga plana mais, Arqueira atrai botões.
- **Festa final:** os corpos que você desenhou aparecem dançando.

## Controles

Setas ou A/D andam, espaço pula, arrastar desenha, 1 a 6 trocam de herói, R volta à bandeira, P pausa, M tira o som. No celular há botões na tela.

## Arquivos

- `corpo.js`: traço para máscara, volume, medidas e comparação com os moldes
- `nivel.js`: percurso, moldes, dicas e botões (é aqui que se cria fase)
- `jogo.js`: física, entrada, câmera e telas
- `molengo.js`: corpo de massa e evoluções
- `herois.js`: os seis heróis
- `mundo.js`: cenário
- `som.js`: música e efeitos gerados na hora
- `testes/robo.js`: robô que joga o percurso inteiro (precisa do Playwright e do servidor na porta 8123)
