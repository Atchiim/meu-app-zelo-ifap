# ZELO — Serviços & Conexão

> **Conectando quem precisa de serviço com quem sabe fazer.**
> Aplicativo PWA desenvolvido no Instituto Federal do Amapá (IFAP).

---

## 1. Descrição Funcional

**Problema resolvido:** quem precisa de um serviço costuma depender de indicações informais, sem comparar preços nem avaliações, e quem presta serviços tem pouca visibilidade. O ZELO reúne anúncios, agendamento e conversa em um só lugar.

**Público-alvo:** pessoas e empresas que precisam contratar serviços, e profissionais autônomos e prestadores que querem divulgar o próprio trabalho.

**Principais funcionalidades:**

- Conta única com dois modos: **Cliente** (contratar) e **Prestador** (trabalhar);
- Catálogo em 4 categorias: **Serviços Pessoais**, **Residencial**, **Empresarial** e **Tecnologia**;
- Busca em tempo real e ordenação por menor preço ou melhor avaliação;
- Publicação, edição, pausa e exclusão de anúncios pelo prestador;
- Foto de perfil e de serviço por arquivo da galeria/PC (até 2 MB, reduzida para no máximo 800×800) ou por link, com imagem padrão caso o link falhe;
- Agendamento com bloqueio de horários já reservados e acompanhamento do status do pedido;
- Chat interno entre cliente e prestador;
- Avaliação do serviço após a conclusão;
- Bloqueio de contratação do próprio anúncio;
- Interface Mobile-First, instalável na tela inicial do celular (PWA).

**Contas de demonstração inclusas:**

- Cliente: `aluno@ifap.edu.br` | Senha: `123456`
- Prestador: `prestador@zelo.com` | Senha: `123456`

> Versão Beta para fins didáticos: contas, anúncios, fotos, mensagens e agendamentos ficam salvos apenas no navegador do aparelho (`localStorage`). O chat não envia mensagens entre aparelhos diferentes, e os selos e avaliações iniciais são dados de demonstração.

---

## 2. Link do Aplicativo Online

https://atchiim.github.io/meu-app-zelo-ifap/

---

## 3. Tecnologias Utilizadas

- **HTML5** semântico;
- **CSS3 + Tailwind CSS** (layout responsivo Mobile-First e variáveis de tema);
- **JavaScript (ES6+) Vanilla** (DOM, CRUD, `localStorage`, `FileReader` e `Canvas`);
- **PWA** com `manifest.json` e Service Worker (`sw.js`) em estratégia *Network-First*.

---

## 4. Ficha Técnica para Registro no INPI (e-Software)

| Campo | Informação |
| :--- | :--- |
| **Título do Programa** | ZELO |
| **Linguagens de Programação** | HTML5, CSS3, JavaScript |
| **Tipo de Programa** | AP-01 — Aplicativo / Software de Gestão / Catálogo Web Mobile |
| **Campo de Aplicação** | AD-01 — Serviços / Comércio / Intermediação de Negócios |
| **Autores** | Alisson Silva Pantoja, Renilson Victor Serique Filho |
| **Turma / Instituição** | Curso de Desenvolvimento de Apps — Instituto Federal do Amapá (IFAP) |
| **Titularidade** | Alisson Silva Pantoja e Renilson Victor Serique Filho |
| **Data da Versão Final** | 28/11/2026 |
| **Algoritmo de Hash** | SHA-512 |
| **Resumo Digital (Hash SHA-512)** | `8E5AE51375A3F82C11853325DDF6424F0A893D0FF0BABFAB5354D55847996988BB6FF3BCF5B0FF19005752279F43865EB477F2B1A8FF2749F8BFF32632C14120` |

---

## 5. Como Executar Localmente

1. **No computador:** mantenha todos os arquivos na mesma estrutura de pastas e abra o `index.html` no navegador (é necessário acesso à internet para carregar o Tailwind CSS e os ícones).
2. **Pelo GitHub Pages:** acesse https://atchiim.github.io/meu-app-zelo-ifap/ no navegador e, no celular, use a opção "Adicionar à tela inicial" para instalar o aplicativo.
