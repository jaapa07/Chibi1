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

## Três modelos na mesma pasta

O texto acima é do **Molengo**, o primeiro modelo. Os outros dois usam os mesmos seis heróis e as mesmas peças, para comparar que tipo de jogo seguir.

| Modelo | Abrir | Tipo | A ideia |
|---|---|---|---|
| Molengo | `index.html` | Aventura | Você desenha o corpo do herói, e a forma decide a física |
| Guerra de Rabisco | `guerra.html` | Batalha | Cada desenho vira tropa, e o vilão copia os seus desenhos |
| Cafuné | `cafune.html` | Relaxante | O planeta é uma gata, e tudo escorrega para onde você penteia |

### Guerra de Rabisco
- Cinco classes lidas da forma: bola, enxame, lança, muralha e espinho. Cada uma vence a seguinte.
- Dez páginas em cinco matérias, cada uma com uma regra: divisão, rio, batida, jato de tinta. A segunda página de cada matéria é um chefe.
- Doze cartas de melhoria, evolução dos sobreviventes, três dificuldades, modo infinito, duelo para dois na mesma tela e álbum dos desenhos.
- Arquivo: `guerra.js`. Equilíbrio: `CL` (roda), `pagina` (inimigo), `CARTAS`, `HAB` (golpes).

### Cafuné
- Doze gatas num mapa e fases surpresa depois delas. Pulgas, nós, espuma, cócega, túnel pelas orelhas, pelo elétrico, leite, rato de corda e espirro.
- Doze acessórios para vestir a gata e o modo "Só cafuné", sem relógio, para pintar o pelo.
- Arquivo: `cafune.js`. Fases em `FASES`, pelagens em `PELOS`, acessórios em `ACES`.

`palco.js` (câmera, luz, partículas) e `estilo.css` são comuns aos dois.

### Testar
Sirva a pasta com `python3 -m http.server 8123` e rode, com o Playwright instalado, `node testes/robo.js` ou `node testes/robo-guerra.js contra,acaso 1`.
