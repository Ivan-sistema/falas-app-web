# Falas Web

Frontend do portal editorial Falas e painel administrativo, criado com Angular 22. Este repositório contém apenas a aplicação web; a API fica no repositório `falas-backend`.

## Executar em desenvolvimento

```bash
npm install
npm start
```

O servidor Angular fica em `http://localhost:4200/`. As chamadas `/api` são encaminhadas para o backend em `http://localhost:3000`.

## Executar com Docker

O Docker Compose compila o Angular para produção e serve os arquivos estáticos com Nginx. As rotas `/api` e `/uploads` são encaminhadas à API:

```powershell
docker compose up --build -d
```

Abra `http://localhost:8080/`. Por padrão, o container encaminha a API para `http://host.docker.internal:3000`, adequado quando a API está rodando na máquina host. Para apontar a um backend em outro endereço, defina `API_UPSTREAM` antes de iniciar:

```powershell
$env:API_UPSTREAM = "https://api.seudominio.com"
docker compose up --build -d
```

Opcionalmente, `WEB_PORT` altera a porta HTTP local (padrão `8080`). Em produção, configure `API_UPSTREAM` com o endereço acessível da API e publique o site atrás de HTTPS.

## Painel editorial

Entre em `http://localhost:4200/admin/login`. O painel exige uma conta criada no backend e usa cookie HTTP-only. Administradores acessam `/admin` para publicar e gerenciar todas as matérias, consultar analytics e criar editores com acesso a uma ou mais editorias. Editores acessam `/editor` e só podem gerenciar matérias nas editorias atribuídas a eles. A lista completa de matérias fica em `/noticias`, as páginas de editoria em `/editorias/:slug` (mulheres, cultura, bem-estar e negocios) e cada matéria em `/noticias/:slug`. Endereços desconhecidos exibem a página 404.

O formulário `#contar-historia` envia mensagens para a caixa de entrada administrativa. A página `/seja-patrocinador` recebe propostas e imagem da marca; o administrador ativa ou desativa cada patrocinador na área editorial, e apenas parceiros ativos aparecem na HOME.

Imagens enviadas pelo painel aceitam PNG, JPEG ou WebP de até 5 MB. Elas são recebidas e armazenadas pela API; configure armazenamento persistente antes de hospedar o site.

Consulte o README do repositório `falas-backend` para configurar a API, o banco de dados e a conta administrativa.

As imagens editoriais e a fonte são carregadas de serviços externos, então precisam de conexão à internet para aparecer corretamente.
