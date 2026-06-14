# Boardnet 2.0

## Sobre o Projeto

O Boardnet 2.0 é uma plataforma para negociação de jogos de tabuleiro entre usuários. O sistema permite o cadastro de jogos, criação de negociações, gerenciamento de ofertas e processamento de pagamentos através da integração com a AbacatePay.

A aplicação é composta por uma API REST desenvolvida em Laravel e uma interface web desenvolvida em Angular, executadas em ambiente containerizado utilizando Docker.

---

## Tecnologias Utilizadas

| Tecnologia | Finalidade                                                 |
| ---------- | ---------------------------------------------------------- |
| Laravel 12 | API REST e regras de negócio                               |
| Angular 20 | Interface web                                              |
| MySQL 8    | Banco de dados relacional                                  |
| Redis      | Cache e gerenciamento de filas                             |
| Nginx      | Servidor web e proxy reverso                               |
| Docker     | Containerização do ambiente                                |
| Ngrok      | Túnel HTTPS para recebimento de webhooks em ambiente local |
| AbacatePay | Processamento de pagamentos em PIX e Cartão de Crédito                            |

---

## Arquitetura

```text
Angular
    │
    ▼
Nginx
    │
    ▼
Laravel API
    │
    ├── MySQL
    ├── Redis
    └── AbacatePay
            │
            ▼
         Ngrok
```

---

## Pré-requisitos

Antes de iniciar, é necessário possuir:

* Docker
* Docker Compose

Para utilizar todas as funcionalidades do sistema também serão necessárias:


* Conta de desenvolvedor na AbacatePay
* Conta no Ngrok

---

## Instalação

### 1. Clonar o repositório

```bash
git clone <url-do-repositorio>
cd boardnet
```

### Configurar variáveis do Docker

```bash
cp .env.example .env
```

Editar apenas:

```env
NGROK_AUTHTOKEN=SEU_TOKEN_NGROK
```

#### Linux

Caso ocorram problemas de permissão em arquivos criados pelos containers, configure também:

```env
UID=1000
GID=1000
```

Obtendo os valores com:

```bash
id -u
id -g
```

#### Windows e macOS

Nenhuma configuração adicional é necessária.

### 3. Configurar variáveis do Laravel

```bash
cp api/.env.example api/.env
```

Configurar as credenciais necessárias:

```env
APP_NAME=Boardnet
APP_ENV=local

DB_CONNECTION=mysql
DB_HOST=db
DB_PORT=3306
DB_DATABASE=boardnet
DB_USERNAME=boardnet
DB_PASSWORD=boardnet

REDIS_HOST=redis

ABACATEPAY_API_KEY=SUA_API_KEY
ABACATEPAY_WEBHOOK_SECRET=SEU_WEBHOOK_SECRET
```

### 4. Construir e iniciar os containers

```bash
docker compose up -d --build
```

### 5. Gerar chave da aplicação

```bash
docker exec api php artisan key:generate
```

### 6. Executar migrations

```bash
docker exec api php artisan migrate
```

### 7. Executar seeders (opcional)

```bash
docker exec api php artisan migrate --seed
```

---

## Acessos

### Frontend

```text
http://localhost:8080
```

### API

```text
http://api.localhost:8080
```

### PhpMyAdmin

```text
http://localhost:8888
```

---

## Configuração do Ngrok

O projeto utiliza um container dedicado para o Ngrok, responsável por disponibilizar uma URL HTTPS pública para recebimento dos webhooks da AbacatePay.

Configure o token do Ngrok no arquivo `.env` da raiz do projeto:

```env
NGROK_AUTHTOKEN=SEU_TOKEN_NGROK
```

---

## Configuração da AbacatePay

Para utilizar a integração de pagamentos é necessário possuir uma conta de desenvolvedor na AbacatePay.

### API Key

Obtenha a chave de API no painel da AbacatePay e configure:

```env
ABACATEPAY_API_KEY=SUA_API_KEY
```

### Webhook

Configure o webhook da aplicação utilizando a URL pública disponibilizada pelo Ngrok.

Exemplo:

```text
https://capable-stagnate-compare.ngrok-free.dev/api/payment/webhook
```

### Webhook Secret

Ao cadastrar o webhook no painel da AbacatePay, defina um segredo para validação das requisições.

Exemplo:

```text
11234
```

Configure o mesmo valor no arquivo `.env` da API:

```env
ABACATEPAY_WEBHOOK_SECRET=11234
```

O sistema utiliza esse segredo para validar a autenticidade dos webhooks recebidos. Caso os valores não coincidam, os eventos enviados pela AbacatePay serão rejeitados.

---

## Fluxo de Pagamento

O processo de pagamento do Boardnet 2.0 segue o fluxo abaixo:

```text
Usuário
   │
   ▼
Criação da cobrança
   │
   ▼
AbacatePay
   │
   ▼
Pagamento PIX
   │
   ▼
Webhook da AbacatePay
   │
   ▼
Ngrok
   │
   ▼
Nginx
   │
   ▼
Laravel
   │
   ├── Atualização do pagamento
   ├── Atualização da negociação
   └── Armazenamento do comprovante
```

### Etapas

1. O usuário inicia o pagamento de uma negociação.
2. O sistema cria uma cobrança através da API da AbacatePay.
3. A AbacatePay retorna os dados do PIX.
4. O usuário realiza o pagamento.
5. A AbacatePay envia um webhook para a aplicação.
6. O Laravel valida a autenticidade da requisição utilizando o `ABACATEPAY_WEBHOOK_SECRET`.
7. O sistema atualiza o status do pagamento.
8. O sistema atualiza o status da negociação.
9. O sistema armazena o comprovante retornado pela AbacatePay (`receipt_url`).

### Importante

A confirmação do pagamento depende exclusivamente do recebimento do webhook.

A simples criação da cobrança ou a geração do QR Code não significa que a negociação foi concluída.

Se o webhook não for recebido ou validado corretamente:

* O pagamento permanecerá pendente.
* A negociação permanecerá pendente.
* O comprovante não será armazenado.
* Os dados da transação não serão atualizados.

---

## Comandos Úteis

### Reiniciar ambiente

```bash
docker compose restart
```

### Parar ambiente

```bash
docker compose down
```

### Reconstruir ambiente

```bash
docker compose up -d --build
```

### Executar comandos Artisan

```bash
docker exec api php artisan <comando>
```

Exemplo:

```bash
docker exec api php artisan migrate
```

---

## Estrutura do Projeto

```text
boardnet/
├── api/
│   ├── app/
│   ├── routes/
│   └── .env
│
├── web/
│   ├── src/
│   └── angular.json
│
├── docker/
│   ├── nginx/
│   ├── php/
│   ├── redis/
│   ├── mysql/
│   └── ngrok/
│
├── uploads/
├── docker-compose.yml
└── .env
```

---

## Ambiente de Desenvolvimento

Todo o ambiente é executado através do Docker.

Não é necessário instalar localmente:

* PHP
* Composer
* Node.js
* Angular CLI
* MySQL
* Redis
* Nginx
* Ngrok

---

## Troubleshooting

### O pagamento foi realizado mas a negociação continua pendente

Verifique:

- Se o container `ngrok` está em execução;
- Se a URL do webhook está correta na AbacatePay;
- Se o `ABACATEPAY_WEBHOOK_SECRET` está configurado corretamente;
- Os logs da API Laravel;
- Os logs do container `ngrok`.

### Problemas de permissão em arquivos gerados pelos containers

Em ambientes Linux, configure as variáveis `UID` e `GID` no arquivo `.env` da raiz do projeto.

---

## Anotações Técnicas

### Ngrok

O projeto utiliza o Ngrok para expor a API local através de uma URL HTTPS pública, permitindo o recebimento de webhooks da AbacatePay durante o desenvolvimento.

Atualmente o container do Ngrok utiliza a opção:

```bash
--host-header=api.localhost
```

Essa configuração é necessária para que as requisições sejam roteadas corretamente pelo Nginx para a API Laravel, uma vez que o servidor da aplicação está configurado com o virtual host:

```nginx
server_name api.localhost;
```

Embora o Ngrok informe que a opção `--host-header` está marcada como *deprecated*, ela permanece funcional e é necessária para o correto funcionamento dos webhooks no ambiente atual do projeto.

Caso a opção seja removida em versões futuras do Ngrok, será necessário revisar a configuração do túnel ou ajustar a configuração dos virtual hosts do Nginx.

### Webhooks da AbacatePay

O fluxo de confirmação de pagamento depende integralmente do recebimento e processamento dos webhooks enviados pela AbacatePay.

A criação de uma cobrança não significa que o pagamento foi confirmado pelo sistema. A confirmação ocorre somente após o recebimento do webhook correspondente.

Entre as informações atualizadas pelo webhook estão:

* Status do pagamento (`payments`);
* URL do comprovante (`receipt_url`);
* Data de confirmação do pagamento;
* Status da negociação (`negotiations`);
* Informações de auditoria da transação.

Caso um pagamento seja concluído na AbacatePay, mas não seja refletido no sistema, verificar:

* Funcionamento do container `ngrok`;
* Configuração do webhook na AbacatePay;
* URL pública do Ngrok cadastrada no painel da AbacatePay;
* Configuração do `ABACATEPAY_WEBHOOK_SECRET`;
* Logs da API Laravel;
* Logs do container `ngrok`;
* Registros de processamento do webhook no sistema.

### UID e GID

Os serviços `api` e `web` são executados utilizando o usuário definido pelas variáveis `UID` e `GID`.

O Docker Compose utiliza valores padrão (`1000:1000`) quando essas variáveis não são definidas, garantindo compatibilidade com ambientes Linux, Windows e macOS.

### Armazenamento de Imagens

O projeto utiliza a pasta:

```text
uploads/
```

para armazenamento persistente das imagens enviadas pelos usuários.

A pasta é montada como volume Docker:

```yaml
./uploads:/var/www/storage/app/public
```

Dessa forma:

- As imagens permanecem disponíveis mesmo após a recriação dos containers;
- O conteúdo não é perdido durante atualizações do ambiente;
- Os arquivos podem ser acessados diretamente pela aplicação Laravel através do disco público.

#### Importante

A pasta `uploads` não deve ser removida durante a manutenção do ambiente, pois isso resultará na perda das imagens armazenadas.

O comando:

```bash
docker compose down
```

não remove os arquivos da pasta.

Por outro lado, a exclusão manual da pasta:

```text
uploads/
```

apagará permanentemente todas as imagens armazenadas no ambiente local.

## Licença

Projeto desenvolvido para fins acadêmicos e de estudo.
