# AgroRisk — Prevenção de risco operacional em máquinas agrícolas

**Equipe sInApse** · Projeto acadêmico (FIAP) desenvolvido em parceria com uma **seguradora parceira** do ramo agrícola.

O AgroRisk monitora máquinas agrícolas (colheitadeiras, tratores, pulverizadores) com sensores embarcados em um ESP32 e transforma a telemetria em um **score de risco explicável de 0 a 100**. O objetivo é **prevenir acidentes** (tombamento, colisão, saída da área segurada, aproximação de rios e escarpas) e dar à seguradora uma visão auditável da exposição da carteira rural, sem que a IA decida sozinha sobre cobertura ou sinistro.

- **Produtor / gestor da fazenda:** vê a frota priorizada por risco, a telemetria ao vivo, a explicação de cada score, relatórios históricos e recebe alertas no celular.
- **Seguradora parceira:** vê a carteira inteira, a exposição por nível de risco, indícios de sinistro para triagem e a governança dos modelos de IA.

Repositório: <https://github.com/Vitoriinoo/AgroRisk-1>

## Integrantes

| Nome | RM |
|---|---:|
| Silvio Dela Libera Neto | 572632 |
| Thainá Almeida Santos | 569110 |
| Vitor Barbosa Vitorino | 570475 |

## Versão final (Sprint 4)

Esta é a versão consolidada apresentada na Sprint 4. Em relação às entregas anteriores, ela inclui:

- **Plataforma web completa com autenticação por perfil** (produtor e seguradora), sessão em cookie `HttpOnly` assinado e isolamento de dados entre clientes aplicado no servidor;
- **Gestão Kanban da frota**, **telemetria ao vivo**, **análise explicável**, **relatórios históricos**, **mapeamento de riscos** e **central da seguradora**;
- **Camada de IA**: explicação em linguagem natural por perfil (corretor, subscritor, analista de sinistros), detector de anomalias treinado com telemetria real e modelo supervisionado de eventos bloqueado até haver rótulos humanos verificados;
- **Alertas no celular** por Web Push (criptografia `aes128gcm` + VAPID) e Telegram;
- **Correções de segurança**: a API de dispositivos passou a falhar fechada em produção sem `DEVICE_API_KEY` (com comparação da chave em tempo constante), a senha das contas de demonstração saiu do repositório (vem de `DEMO_PASSWORD`, e em produção as contas demo só são criadas com `SEED_DEMO_USERS=1`), o produtor não consegue mais transferir para si uma máquina de outro cliente, a exportação CSV neutraliza fórmulas, as respostas de erro 500 não expõem detalhes internos e arquivos com credenciais e links internos foram removidos;
- Textos e rotas neutros: o perfil corporativo chama-se `seguradora` (página `/seguradora.html`, rota `/api/seguradora-portfolio`).

## Arquitetura

```text
 Sensores (HC-SR04, DHT11, MPU-6050, GPS NEO-6M, buzzer)
        │
        ▼
     ESP32 ──── Wi-Fi + HTTPS (x-device-key) ─────────────┐
        │                                                 │
        └── cabo USB / serial ──> Gateway Node.js local ──┤
                                                          ▼
                                    API serverless Node.js (Vercel)
                                    • regras de risco (score 0-100)
                                    • explicação + modelos de IA
                                    • comandos para o buzzer
                                    • alertas Web Push / Telegram
                                                          │
                                                          ▼
                                         PostgreSQL (Neon): telemetria,
                                         frota, carteira, trilha de auditoria
                                                          │
                                                          ▼
                     Dashboards HTML/JS: produtor (frota, telemetria, análise,
                     relatórios, mapeamento) e seguradora (carteira e triagem)

 Em paralelo: MVP Python (pandas): CSV/JSON/simulação → score, alertas e relatórios
```

1. **Hardware (`firmware/`)**: o ESP32 lê distância frontal, temperatura/umidade, inclinação (roll/pitch com filtro complementar) e GPS. O buzzer é acionado localmente por obstáculo e também por comando remoto da API (ex.: saída da geofence).
2. **Transmissão**: Wi-Fi direto para a API ou, como contingência, cabo USB até o **gateway** (`gateway/`), que reenvia as leituras à mesma API.
3. **API (`api/`, `handlers/`, `lib/`)**: autentica o dispositivo, calcula estabilidade, geofence, zonas perigosas e o **score explicável** (fatores somados e limitados a 100: `0–29` BAIXO, `30–59` MÉDIO, `60–100` ALTO), grava a leitura e devolve o comando do buzzer.
4. **Banco (`db/schema.sql`)**: PostgreSQL/Neon. Sem `DATABASE_URL`, a API usa armazenamento em memória com dados demonstrativos (útil para avaliação local).
5. **IA/ML**: a regra determinística continua soberana; a IA explica, detecta comportamento incomum e só treina o modelo de eventos com ocorrências validadas por humanos. Ver [Governança do modelo](docs/GOVERNANCA_MODELO.md) e [Modelo de IA real e gratuito](docs/MODELO_REAL_GRATUITO.md).
6. **Alertas**: leituras críticas geram notificação no celular do operador ([detalhes](docs/ALERTAS_CELULAR.md)).

## Funcionalidades e telas

| Tela | Rota | Perfil | O que mostra |
|---|---|---|---|
| Login | `/login.html` | público | acesso único; redireciona conforme o perfil |
| Gestão da frota (Kanban) | `/frota.html` | produtor | colunas Risco alto / médio / baixo / sem sinal, busca, filtros e cadastro de máquinas |
| Telemetria ao vivo | `/telemetria.html?deviceId=...` | produtor | distância, temperatura, inclinação, GPS e geofence no mapa, histórico, eventos e exportação CSV |
| Análise explicável | `/analise.html?deviceId=...` | produtor | score, fatores, leitura por perfil (corretor, subscritor, sinistros) e registro de ocorrências |
| Relatórios históricos | `/relatorios.html` | produtor e seguradora | consolidação por fazenda, região, equipamento ou dia; fatores predominantes; CSV |
| Mapeamento de riscos | `/mapeamento-riscos.html` | produtor | geofence e zonas perigosas (rios, pedreiras, escarpas) sugeridas pelo OpenStreetMap e confirmadas pelo operador |
| Central da seguradora | `/seguradora.html` | seguradora | exposição da carteira, prioridades, sinistros e indícios, laboratório de IA e validação de rótulos |

Principais rotas de API: `POST /api/telemetry` e `GET /api/commands` (dispositivo, exigem `x-device-key`), `POST /api/login`, `GET /api/fleet`, `GET /api/analysis`, `GET /api/reports`, `GET /api/export.csv`, `GET /api/seguradora-portfolio` e `GET /api/model-readiness` (somente seguradora), `GET /api/health`.

## Como executar localmente

Requisitos: **Node.js 18+** (testado com Node 22) e **Python 3.10+** para o MVP Python.

### 1. Plataforma web (pré-visualização sem hardware e sem banco)

```powershell
npm install
npm run preview
```

Abra <http://localhost:4000>. O servidor de pré-visualização emula o roteamento da Vercel e usa **dados demonstrativos em memória** (frota, carteira e cenários de risco). As contas de demonstração são `produtor@agrorisk.demo` (portal do produtor) e `seguradora@agrorisk.demo` (central da seguradora).

> **Senha das contas de demonstração:** não fica documentada no repositório. No ambiente local, sem a variável `DEMO_PASSWORD`, o sistema usa um valor padrão apenas de desenvolvimento definido em `lib/db.js`; em produção as contas demo só são criadas ou redefinidas com `SEED_DEMO_USERS=1` e a senha em `DEMO_PASSWORD`. As credenciais e o link da demonstração online constam no **PDF de entrega**.

Para simular o ESP32 enviando telemetria ao servidor local:

```powershell
curl -X POST "http://localhost:4000/api/telemetry?deviceId=colheitadeira-01" -H "content-type: application/json" -d "{\"telemetry\":{\"distanceCm\":20,\"acceleration\":{\"x\":0,\"y\":3.35,\"z\":9.21},\"environment\":{\"temperatureC\":31}}}"
```

Se `DEVICE_API_KEY` estiver definida, inclua `-H "x-device-key: <sua chave>"`.

### 2. Testes automatizados

```powershell
npm test
cd python_mvp
python -m pip install -r requirements.txt
python -m unittest discover -s tests -v
```

`npm test` cobre integração híbrida (telemetria, GPS, zonas, CSV), score e frota, explicação, autenticação e isolamento de carteiras, modelo real e validação humana, Web Push, Telegram, relatórios, autenticação de dispositivos (fail-closed), posse de máquinas entre clientes (IDOR) e endurecimento de segurança (seed de contas demo e CSV injection).

### 3. MVP Python

```powershell
cd python_mvp
python main.py
python main.py --entrada csv --arquivo data/telemetria_exemplo.csv --saida output_csv
```

Gera `analise_risco.csv`, `resumo_risco.json`, `registros_rejeitados.csv` e `dashboard_risco.png`. Detalhes em [python_mvp/README.md](python_mvp/README.md).

### 4. Hardware, gateway e nuvem

- **Firmware**: copie `firmware/AgroRiskESP32/secrets.example.h` para `secrets.h` (não versionado), informe Wi-Fi, URL da API e `DEVICE_API_KEY` e grave pelo Arduino IDE. Ver [firmware/AgroRiskESP32/README.md](firmware/AgroRiskESP32/README.md) e [INTEGRACAO_BUZZER_ESP32.md](INTEGRACAO_BUZZER_ESP32.md).
- **Gateway USB**: copie `.env.example` para `.env`, preencha `CLOUD_API_URL`, `DEVICE_ID` e `DEVICE_API_KEY` e rode `npm run gateway` (feche antes o Monitor Serial). Ver [gateway/README.md](gateway/README.md).
- **Servidor local com porta serial**: `npm start` (porta 3000; usa o pacote `serialport`).
- **Nuvem (Vercel + Neon)**: configure `DATABASE_URL`, `APP_SESSION_SECRET`, `DEVICE_API_KEY` e, para criar as contas demo, `SEED_DEMO_USERS=1` com `DEMO_PASSWORD` nas variáveis de ambiente do projeto. Sem `DEVICE_API_KEY`, a API recusa toda telemetria em produção. Ver [docs/ARQUITETURA_VERCEL.md](docs/ARQUITETURA_VERCEL.md) e [docs/DBEAVER.md](docs/DBEAVER.md).

Arquivos `.env*` (exceto `.env.example`) e `secrets.h` estão no `.gitignore` e nunca devem ser versionados.

## Estrutura do repositório

```text
AgroRisk/
├── api/             roteador único das funções serverless (Vercel)
├── handlers/        uma função por rota de API
├── lib/             regras de risco, explicação, modelos, autenticação, banco e alertas
├── db/              esquema PostgreSQL
├── public/          telas HTML/CSS/JS (login, frota, telemetria, análise, relatórios, mapeamento, seguradora)
├── firmware/        código do ESP32 e exemplo de configuração
├── gateway/         ponte USB/serial → API em nuvem
├── python_mvp/      MVP Python (pandas) com testes
├── scripts/         testes automatizados, pré-visualização, treino de modelos e utilitários
└── docs/            arquitetura, banco, alertas e governança da IA
```

## Limitações e pendências

- Contratos, apólices e sinistros da carteira são **fictícios** (marcados como demonstrativos na interface); apenas a telemetria do protótipo é real.
- O **modelo supervisionado de eventos** permanece bloqueado: exige ao menos 30 rótulos positivos, 30 negativos e 5 máquinas com ocorrências validadas pela seguradora. O detector de anomalias exige ao menos 500 leituras reais.
- Os pesos do score foram definidos pela equipe e precisam ser **calibrados com especialistas e histórico de sinistros** antes de uso real.
- O buzzer remoto é acionado pela API em saída da geofence e em zona perigosa crítica; obstáculo e inclinação acionam o buzzer **localmente** no ESP32.
- O protótipo foi validado com um único conjunto de hardware; em ambiente interno o GPS depende do fallback de localização do navegador.
- As telas `versao-1/2/3-*.html` em `public/` são protótipos visuais de sprints anteriores, mantidos como histórico.

## Documentação complementar

- [MVP Python](python_mvp/README.md)
- [Arquitetura em nuvem](docs/ARQUITETURA_VERCEL.md)
- [Banco no DBeaver](docs/DBEAVER.md)
- [Alertas no celular](docs/ALERTAS_CELULAR.md)
- [Governança da camada analítica](docs/GOVERNANCA_MODELO.md)
- [Modelo de IA real e gratuito](docs/MODELO_REAL_GRATUITO.md)
- [Firmware do ESP32](firmware/AgroRiskESP32/README.md)
- [Integração do buzzer](INTEGRACAO_BUZZER_ESP32.md)
