/* ==========================================================================
   APP.JS — LÓGICA COMPLETA DO APLICATIVO ZELO (PWA IFAP)
   ==========================================================================
   PONTE DIDÁTICA (FLUTTERFLOW ➔ JAVASCRIPT PURO):
   - Data Schema (ServicoModel)          ➔ { id, prestadorId, titulo, categoria, descricao, preco, imagem, ativo, criadoEm }
   - App State (listaItens, Persisted)   ➔ Arrays salvos no localStorage do navegador
   - Authenticated User                  ➔ Objeto salvo em CHAVE_SESSAO no localStorage
   - Generate Dynamic Children           ➔ Função renderizarLista() usando .map()
   - Update App State (Add to List)      ➔ Função cadastrarItem()
   - Show Snack Bar                      ➔ Função mostrarSnackBar()
   ========================================================================== */

/* ==========================================================================
   BLOCO 1: CONFIGURAÇÃO E CHAVES DE MEMÓRIA
   As três primeiras chaves foram mantidas para não perder dados já salvos.
   ========================================================================== */

const CHAVE_STORAGE = 'ifap_app_lista_itens';
const CHAVE_USUARIOS = 'ifap_app_usuarios';
const CHAVE_SESSAO = 'ifap_app_usuario_logado';
const CHAVE_CONVERSAS = 'zelo_conversas';
const CHAVE_AGENDAMENTOS = 'zelo_agendamentos';
const CHAVE_AVALIACOES = 'zelo_avaliacoes';
const CHAVE_VERSAO_DADOS = 'zelo_versao_dados';
const VERSAO_DADOS = '3';
const TAMANHO_MAXIMO_ARQUIVO = 2 * 1024 * 1024; // 2 MB
const LADO_MAXIMO_FOTO = 800; // pixels
const IMAGEM_PADRAO = './assets/icon.svg';

const CATEGORIAS = ['Serviços Pessoais', 'Residencial', 'Empresarial', 'Tecnologia'];

/** Ilustração padrão de cada categoria (o nome do arquivo não tem acento nem espaço). */
const IMAGENS_CATEGORIA = {
  'Serviços Pessoais': './assets/servicos_pessoais.svg',
  'Residencial': './assets/residencial.svg',
  'Empresarial': './assets/empresarial.svg',
  'Tecnologia': './assets/tecnologia.svg'
};
const HORARIOS_ATENDIMENTO = ['08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];

const ROTULOS_STATUS = {
  pendente: 'Aguardando confirmação',
  confirmado: 'Confirmado',
  concluido: 'Concluído',
  cancelado: 'Cancelado'
};

/** Contas de demonstração criadas automaticamente. */
const USUARIOS_INICIAIS = [
  {
    id: 'user_demo_ifap',
    nome: 'Aluno Demonstração',
    email: 'aluno@ifap.edu.br',
    senha: '123456',
    bio: 'Estudante do Curso de Desenvolvimento de Apps • IFAP',
    foto: '',
    criadoEm: 'Conta de demonstração'
  },
  {
    id: 'user_demo_prestador',
    nome: 'Prestador Exemplo',
    email: 'prestador@zelo.com',
    senha: '123456',
    bio: 'Conta de demonstração de profissional',
    foto: '',
    criadoEm: 'Conta de demonstração'
  }
];

/** Serviços de exemplo (o último pertence à conta do aluno, para testar a trava). */
const ITENS_INICIAIS = [
  {
    id: 'servico_demo_manicure',
    prestadorId: 'user_demo_prestador',
    titulo: 'Manicure & Pedicure a Domicílio',
    categoria: 'Serviços Pessoais',
    descricao: 'Atendimento residencial completo com material 100% esterilizado, cutilagem funda e opção de nail art.',
    preco: 'R$ 60,00',
    imagem: '',
    selo: 'Profissional Verificada',
    ativo: true,
    criadoEm: 'Exemplo inicial'
  },
  {
    id: 'servico_demo_1',
    prestadorId: 'user_demo_prestador',
    titulo: 'Faxina residencial completa',
    categoria: 'Residencial',
    descricao: 'Limpeza de salas, quartos, cozinha e banheiros. Anúncio de demonstração.',
    preco: 'R$ 150,00',
    imagem: '',
    ativo: true,
    criadoEm: 'Exemplo inicial'
  },
  {
    id: 'servico_demo_2',
    prestadorId: 'user_demo_prestador',
    titulo: 'Sanitização de escritórios',
    categoria: 'Empresarial',
    descricao: 'Limpeza comercial e sanitização de salas e áreas comuns. Anúncio de demonstração.',
    preco: 'R$ 280,00',
    imagem: '',
    ativo: true,
    criadoEm: 'Exemplo inicial'
  },
  {
    id: 'servico_demo_4',
    prestadorId: 'user_demo_prestador',
    titulo: 'Formatação de computador',
    categoria: 'Tecnologia',
    descricao: 'Formatação, instalação de programas e backup básico. Anúncio de demonstração.',
    preco: 'R$ 90,00',
    imagem: '',
    ativo: true,
    criadoEm: 'Exemplo inicial'
  },
  {
    id: 'servico_demo_5',
    prestadorId: 'user_demo_ifap',
    titulo: 'Instalação de redes e roteadores',
    categoria: 'Tecnologia',
    descricao: 'Configuração de Wi-Fi, cabeamento e roteadores. Anúncio de demonstração.',
    preco: 'R$ 120,00',
    imagem: '',
    ativo: true,
    criadoEm: 'Exemplo inicial'
  }
];

/** Avaliações fictícias, identificadas como exemplo, para a ordenação ter dados. */
const AVALIACOES_INICIAIS = [
  { id: 'aval_demo_1', servicoId: 'servico_demo_1', autorNome: 'Cliente Exemplo', nota: 4, comentario: 'Avaliação de demonstração.' },
  { id: 'aval_demo_2', servicoId: 'servico_demo_2', autorNome: 'Cliente Exemplo', nota: 5, comentario: 'Avaliação de demonstração.' },
  { id: 'aval_demo_manicure', servicoId: 'servico_demo_manicure', autorNome: 'Cliente Exemplo', nota: 5, comentario: 'Avaliação de demonstração.' },
  { id: 'aval_demo_4', servicoId: 'servico_demo_4', autorNome: 'Cliente Exemplo', nota: 5, comentario: 'Avaliação de demonstração.' },
  { id: 'aval_demo_5', servicoId: 'servico_demo_4', autorNome: 'Cliente Exemplo 2', nota: 4, comentario: 'Avaliação de demonstração.' }
];

/** Imagem própria; sem link, usa a ilustração do serviço ou da categoria. */
function imagemPadraoServico(item) {
  if (item.id === 'servico_demo_5') return './assets/redes.svg';
  return IMAGENS_CATEGORIA[item.categoria] || IMAGEM_PADRAO;
}

function imagemDoServico(item) {
  const segura = obterUrlImagemSegura(normalizarLinkImagem(item.imagem));
  return segura === IMAGEM_PADRAO ? imagemPadraoServico(item) : segura;
}

/* Variáveis auxiliares de interface (não precisam ser persistidas) */
let temporizadorSnackBar = null;
let fluxoEscolhido = 'cliente';
let categoriaAtiva = '';
let ordenacaoAtiva = '';
let idServicoEmEdicao = null;
let idServicoAberto = null;
let chatAtual = null;

/* ==========================================================================
   BLOCO 2: ESTADO DO APP (App State com Persisted = true no localStorage)
   ========================================================================== */

/**
 * Carrega a lista de serviços salva no navegador (localStorage).
 * Se for o primeiro acesso (valor null), inicializa com ITENS_INICIAIS.
 * @returns {Array<Object>}
 */
function carregarItens() {
  try {
    const dadosSalvos = localStorage.getItem(CHAVE_STORAGE);

    // Primeiro acesso do usuário: grava e devolve os itens de exemplo
    if (dadosSalvos === null) {
      salvarItens(ITENS_INICIAIS);
      return [...ITENS_INICIAIS];
    }

    const listaConvertida = JSON.parse(dadosSalvos);
    return Array.isArray(listaConvertida) ? listaConvertida : [];
  } catch (erro) {
    console.warn('Não foi possível ler o localStorage. Usando lista inicial.', erro);
    return [...ITENS_INICIAIS];
  }
}

/**
 * Salva o array atualizado de serviços no localStorage.
 * @param {Array<Object>} lista
 * @returns {boolean} false se o navegador recusar (ex.: armazenamento cheio).
 */
function salvarItens(lista) {
  return salvarLista(CHAVE_STORAGE, lista);
}

/** Lê uma lista genérica (conversas, agendamentos, avaliações). */
function carregarLista(chave) {
  try {
    const lista = JSON.parse(localStorage.getItem(chave) || '[]');
    return Array.isArray(lista) ? lista : [];
  } catch (erro) {
    console.warn(`Erro ao ler ${chave}:`, erro);
    return [];
  }
}

/** Grava uma lista genérica. Retorna false se o navegador recusar. */
function salvarLista(chave, lista) {
  try {
    localStorage.setItem(chave, JSON.stringify(lista));
    return true;
  } catch (erro) {
    console.error(`Erro ao salvar ${chave}:`, erro);
    mostrarSnackBar('Não foi possível salvar: armazenamento cheio ou bloqueado.');
    return false;
  }
}

/**
 * Carrega a lista de usuários cadastrados localmente.
 * @returns {Array<Object>}
 */
function carregarUsuarios() {
  try {
    const dadosSalvos = localStorage.getItem(CHAVE_USUARIOS);

    if (dadosSalvos === null) {
      salvarUsuarios(USUARIOS_INICIAIS);
      return [...USUARIOS_INICIAIS];
    }

    const lista = JSON.parse(dadosSalvos);
    return Array.isArray(lista) ? lista : [...USUARIOS_INICIAIS];
  } catch (erro) {
    console.warn('Erro ao ler usuários salvos:', erro);
    return [...USUARIOS_INICIAIS];
  }
}

/**
 * Salva a lista de usuários cadastrados no localStorage.
 * @param {Array<Object>} lista
 */
function salvarUsuarios(lista) {
  return salvarLista(CHAVE_USUARIOS, lista);
}

/**
 * Retorna o usuário atualmente logado (equivalente ao "Authenticated User").
 * @returns {Object | null}
 */
function obterUsuarioLogado() {
  try {
    const sessao = localStorage.getItem(CHAVE_SESSAO);
    return sessao ? JSON.parse(sessao) : null;
  } catch (erro) {
    console.warn('Erro ao ler sessão do usuário:', erro);
    return null;
  }
}

/**
 * Grava os dados do usuário logado na sessão local.
 * @param {Object} usuario
 */
function salvarUsuarioLogado(usuario) {
  return salvarLista(CHAVE_SESSAO, usuario);
}

/** Atualiza o usuário logado na sessão e na lista geral (mesma conta). */
function atualizarDadosUsuario(alteracoes) {
  const atual = obterUsuarioLogado();
  if (!atual) return null;

  const atualizado = { ...atual, ...alteracoes };
  const usuarios = carregarUsuarios();
  const novaLista = usuarios.map((u) => (String(u.id) === String(atualizado.id) ? atualizado : u));
  if (!salvarUsuarios(novaLista)) return null;
  if (!salvarUsuarioLogado(atualizado)) {
    salvarUsuarios(usuarios); // desfaz para as duas cópias não divergirem
    return null;
  }
  return atualizado;
}

/** Converte dados da categoria antiga "Obra" para a organização atual. */
function migrarCategoriaObra() {
  const lista = carregarItens()
    .filter((item) => !(item.id === 'servico_demo_3' && item.titulo === 'Limpeza pós-obra'))
    // Anúncios de obra criados pelo usuário são serviços no imóvel: vão para Residencial
    .map((item) => (item.categoria === 'Obra' ? { ...item, categoria: 'Residencial' } : item));

  const manicure = ITENS_INICIAIS.find((item) => item.id === 'servico_demo_manicure');
  if (!lista.some((item) => item.id === manicure.id)) lista.unshift(manicure);
  if (!salvarItens(lista)) return false;

  // Pedidos em aberto do exemplo removido são cancelados
  if (!lista.some((item) => item.id === 'servico_demo_3')) {
    const agendamentos = carregarLista(CHAVE_AGENDAMENTOS).map((ag) =>
      ag.servicoId === 'servico_demo_3' && (ag.status === 'pendente' || ag.status === 'confirmado')
        ? { ...ag, status: 'cancelado' }
        : ag
    );
    salvarLista(CHAVE_AGENDAMENTOS, agendamentos);
  }

  const avaliacoes = carregarLista(CHAVE_AVALIACOES).filter((a) => a.id !== 'aval_demo_3');
  if (!avaliacoes.some((a) => a.id === 'aval_demo_manicure')) {
    avaliacoes.push(AVALIACOES_INICIAIS.find((a) => a.id === 'aval_demo_manicure'));
  }
  return salvarLista(CHAVE_AVALIACOES, avaliacoes);
}

/**
 * Prepara os dados salvos no navegador para a versão atual.
 * Roda uma única vez por navegador a cada nova VERSAO_DADOS.
 */
function migrarDadosZelo() {
  try {
    const versaoSalva = localStorage.getItem(CHAVE_VERSAO_DADOS);
    if (versaoSalva === VERSAO_DADOS) return;

    // Primeiro acesso ou dados do template antigo (anteriores à versão 2)
    if (versaoSalva !== '2') {
      const usuarios = carregarUsuarios();
      USUARIOS_INICIAIS.forEach((demo) => {
        const existe = usuarios.some((u) => u.id === demo.id || u.email === demo.email);
        if (!existe) usuarios.push(demo);
      });
      salvarUsuarios(usuarios);

      const exemplosDoTemplate = {
        '1700000000001': 'Açaí Médio com Tapioca',
        '1700000000002': 'Oficina de Desenvolvimento PWA'
      };

      const antigos = localStorage.getItem(CHAVE_STORAGE) === null ? [] : carregarItens();

      // Itens criados no template não tinham dono: passam para a conta de demonstração
      const lista = antigos
        .filter((item) => exemplosDoTemplate[item.id] !== item.titulo)
        .map((item) => ({
          prestadorId: 'user_demo_ifap',
          categoria: 'Residencial',
          ativo: true,
          ...item
        }));

      ITENS_INICIAIS.forEach((demo) => {
        if (!lista.some((item) => item.id === demo.id)) lista.push(demo);
      });
      salvarItens(lista);

      if (localStorage.getItem(CHAVE_AVALIACOES) === null) {
        salvarLista(CHAVE_AVALIACOES, AVALIACOES_INICIAIS);
      }
    }

    if (!migrarCategoriaObra()) return;
    localStorage.setItem(CHAVE_VERSAO_DADOS, VERSAO_DADOS);
  } catch (erro) {
    console.warn('Não foi possível preparar os dados do ZELO:', erro);
  }
}

/* ==========================================================================
   BLOCO 2B: REGRAS DE NEGÓCIO (identidade, preço, avaliação)
   ========================================================================== */

/**
 * TRAVA DE AUTOCONTRATAÇÃO: compara somente IDs únicos, nunca nomes.
 * A checagem de ausência evita que "undefined" === "undefined" dê verdadeiro.
 */
function ehProprietario(usuarioLogado, servico) {
  if (!usuarioLogado || !servico) return false;
  if (!usuarioLogado.id || !servico.prestadorId) return false;
  return String(usuarioLogado.id) === String(servico.prestadorId);
}

/** Cliente só pode conversar/contratar anúncio ativo, com dono e que não seja seu. */
function podeContratar(usuario, servico) {
  return Boolean(
    usuario &&
    servico &&
    servico.prestadorId &&
    servico.ativo !== false &&
    !ehProprietario(usuario, servico)
  );
}

function obterModo() {
  const usuario = obterUsuarioLogado();
  return usuario && usuario.modoAtual === 'prestador' ? 'prestador' : 'cliente';
}

function buscarServico(id) {
  return carregarItens().find((item) => String(item.id) === String(id));
}

function nomeDoUsuario(id) {
  const usuario = carregarUsuarios().find((u) => String(u.id) === String(id));
  return usuario ? usuario.nome : 'Usuário';
}

/** Converte "R$ 1.200,50" em 1200.5. Sem número = vai para o fim da ordenação. */
function extrairPreco(texto) {
  const valor = String(texto || '').toLowerCase();
  if (valor.includes('grátis') || valor.includes('gratuito')) return 0;

  const encontrado = valor.match(/\d[\d.,]*/);
  if (!encontrado) return Number.POSITIVE_INFINITY;

  let numero = encontrado[0];
  if (numero.includes(',')) {
    numero = numero.replace(/\./g, '').replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(numero)) {
    numero = numero.replace(/\./g, '');
  }

  const convertido = parseFloat(numero);
  return Number.isNaN(convertido) ? Number.POSITIVE_INFINITY : convertido;
}

/** Média e quantidade de avaliações de um serviço. */
function obterNota(servicoId, avaliacoes = carregarLista(CHAVE_AVALIACOES)) {
  const doServico = avaliacoes.filter((a) => String(a.servicoId) === String(servicoId));
  if (doServico.length === 0) return { media: 0, total: 0 };

  const soma = doServico.reduce((acumulado, a) => acumulado + Number(a.nota), 0);
  return { media: soma / doServico.length, total: doServico.length };
}

function formatarNota(nota) {
  if (nota.total === 0) return 'Sem avaliações';
  return `★ ${nota.media.toFixed(1).replace('.', ',')} (${nota.total})`;
}

/** Remove acentos e caixa para a busca encontrar "formatacao" = "Formatação". */
function normalizarTexto(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

/** Data de hoje no fuso do aparelho, no formato AAAA-MM-DD. */
function dataLocalISO(data = new Date()) {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}

function formatarDataBR(dataISO) {
  return String(dataISO || '').split('-').reverse().join('/');
}

/* ==========================================================================
   BLOCO 3: NAVEGAÇÃO ENTRE TELAS, MODOS E MODAL DE DETALHES
   ========================================================================== */

/**
 * Alterna entre as telas, atualizando a Bottom NavBar.
 * @param {'home' | 'cadastro' | 'agenda' | 'mensagens' | 'perfil'} nomeTela
 */
function mostrarTela(nomeTela) {
  // Cadastro de serviço é exclusivo do modo Prestador
  if (nomeTela === 'cadastro' && obterModo() !== 'prestador') nomeTela = 'home';

  const nomes = ['home', 'cadastro', 'agenda', 'mensagens', 'perfil'];

  nomes.forEach((chave) => {
    const secao = document.getElementById(`tela-${chave}`);
    const botao = document.getElementById(`nav-${chave}`);
    if (!secao || !botao) return;

    if (chave === nomeTela) {
      secao.classList.remove('hidden');
      botao.classList.remove('nav-inativa');
      botao.classList.add('nav-ativa');
      botao.setAttribute('aria-current', 'page');
    } else {
      secao.classList.add('hidden');
      botao.classList.remove('nav-ativa');
      botao.classList.add('nav-inativa');
      botao.removeAttribute('aria-current');
    }
  });

  // Sair da tela de edição descarta a edição em andamento
  if (nomeTela !== 'cadastro' && idServicoEmEdicao) limparFormularioServico();

  if (nomeTela === 'cadastro') {
    const campoTitulo = document.getElementById('CampoTitulo');
    if (campoTitulo) campoTitulo.focus();
  }

  if (nomeTela === 'home') renderizarLista();
  if (nomeTela === 'agenda') renderizarAgenda();
  if (nomeTela === 'mensagens') renderizarConversas();
  if (nomeTela === 'perfil') renderizarPerfil();

  window.scrollTo({ top: 0, behavior: 'smooth' });
  atualizarIcones();
}

/** Ajusta Home, barra inferior e textos conforme o modo atual. */
function aplicarModoNaInterface() {
  const usuario = obterUsuarioLogado();
  if (!usuario) return;

  const prestador = obterModo() === 'prestador';

  document.getElementById('nav-cadastro').classList.toggle('hidden', !prestador);
  document.getElementById('grid-categorias').classList.toggle('hidden', prestador);
  document.getElementById('barra-ordenacao').classList.toggle('hidden', prestador);
  document.getElementById('painel-resumo').classList.toggle('hidden', !prestador);

  document.getElementById('texto-nav-home').textContent = prestador ? 'Painel' : 'Início';
  document.getElementById('titulo-lista').textContent = prestador ? 'Meus Anúncios' : 'Serviços Disponíveis';
  document.getElementById('titulo-agenda').textContent = prestador ? 'Pedidos Recebidos' : 'Meus Agendamentos';

  const primeiroNome = (usuario.nome || 'Usuário').trim().split(' ')[0];
  document.getElementById('saudacao-usuario').textContent =
    `Olá, ${primeiroNome} • Modo ${prestador ? 'Prestador' : 'Cliente'}`;

  document.getElementById('perfil-modo-atual').textContent = prestador ? 'Modo Prestador' : 'Modo Cliente';
  document.getElementById('texto-alternar-modo').textContent =
    `Alternar para Modo ${prestador ? 'Cliente' : 'Prestador'}`;
}

/** Limpa busca, categoria e ordenação. */
function resetarFiltros() {
  categoriaAtiva = '';
  ordenacaoAtiva = '';
  const campoBusca = document.getElementById('campo-busca');
  if (campoBusca) campoBusca.value = '';
  atualizarBotoesFiltro();
}

/** Troca Cliente <-> Prestador na mesma conta, sem deslogar. */
function alternarModoUsuario() {
  const usuario = obterUsuarioLogado();
  if (!usuario) return;

  const novoModo = obterModo() === 'prestador' ? 'cliente' : 'prestador';
  atualizarDadosUsuario({
    modoAtual: novoModo,
    perfilProfissional: usuario.perfilProfissional || novoModo === 'prestador'
  });

  fecharDetalhes();
  fecharChat();
  resetarFiltros();
  limparFormularioServico();
  aplicarModoNaInterface();
  mostrarTela('home');
  mostrarSnackBar(`Modo ${novoModo === 'prestador' ? 'Prestador' : 'Cliente'} ativado.`);
}

/**
 * Abre o Modal de Detalhes preenchendo os dados do serviço selecionado.
 * @param {string} id
 */
function abrirDetalhes(id) {
  const item = buscarServico(id);
  const usuario = obterUsuarioLogado();
  if (!item || !usuario) return;

  idServicoAberto = item.id;

  const modal = document.getElementById('modal-detalhes');
  const imgEl = document.getElementById('detalhe-imagem');
  const btnExcluir = document.getElementById('btn-excluir-detalhe');
  const btnChat = document.getElementById('btn-chat-detalhe');
  const btnContratar = document.getElementById('btn-contratar-detalhe');
  const aviso = document.getElementById('detalhe-aviso-proprietario');

  // Configura a imagem com fallback automático caso o link esteja vazio ou quebrado
  imgEl.onerror = function () {
    this.onerror = null;
    this.src = imagemPadraoServico(item);
  };
  imgEl.src = imagemDoServico(item);
  imgEl.alt = item.titulo;

  // Usa textContent (seguro contra XSS) para preencher os textos do modal
  document.getElementById('detalhe-titulo').textContent = item.titulo;
  document.getElementById('detalhe-descricao').textContent = item.descricao;
  document.getElementById('detalhe-data').textContent = item.criadoEm || 'Data não informada';
  document.getElementById('detalhe-preco').textContent = item.preco || 'A combinar';
  document.getElementById('detalhe-categoria').textContent = item.categoria || '';
  document.getElementById('detalhe-nota').textContent =
    formatarNota(obterNota(item.id)) + (item.selo ? ` — ${item.selo}` : '');
  document.getElementById('detalhe-prestador').textContent = nomeDoUsuario(item.prestadorId);

  const dono = ehProprietario(usuario, item);
  const liberado = podeContratar(usuario, item);

  aviso.classList.toggle('hidden', !dono);
  btnChat.disabled = !liberado;
  btnContratar.disabled = !liberado;
  btnChat.onclick = () => abrirChat(item.id);
  btnContratar.onclick = () => abrirAgendamento(item.id);
  document.getElementById('bloco-agendamento').classList.add('hidden');

  // Somente o dono vê o botão de excluir
  btnExcluir.classList.toggle('hidden', !dono);
  btnExcluir.onclick = () => excluirItem(item.id);

  const avaliacoes = carregarLista(CHAVE_AVALIACOES).filter((a) => a.servicoId === item.id);
  document.getElementById('detalhe-avaliacoes').innerHTML = avaliacoes.length
    ? avaliacoes
        .map(
          (a) => `
            <div class="bg-tema-fundo rounded-xl px-3 py-2">
              <p class="text-xs font-semibold text-slate-700">
                ${escaparHTML(a.autorNome)} <span class="text-tema-secundario">★ ${Number(a.nota)}</span>
              </p>
              <p class="text-xs text-slate-500">${escaparHTML(a.comentario || '')}</p>
            </div>`
        )
        .join('')
    : '<p class="text-xs text-slate-400">Este serviço ainda não foi avaliado.</p>';

  modal.classList.remove('hidden');
  modal.firstElementChild.scrollTop = 0;
  atualizarIcones();
}

/** Fecha o Modal de Detalhes. */
function fecharDetalhes() {
  const modal = document.getElementById('modal-detalhes');
  if (modal) modal.classList.add('hidden');
  idServicoAberto = null;
}

/* ==========================================================================
   BLOCO 4: RENDERIZAÇÃO DINÂMICA (Generate Dynamic Children)
   ========================================================================== */

/**
 * Escapa caracteres especiais de HTML para evitar injeção de código (XSS)
 * ao montar os cards com innerHTML.
 * @param {string} texto
 * @returns {string}
 */
function escaparHTML(texto) {
  if (typeof texto !== 'string') return '';
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Aceita apenas links seguros (http, https, relativo) ou foto local em Base64.
 * @param {string} url
 * @returns {string}
 */
function obterUrlImagemSegura(url) {
  if (!url || typeof url !== 'string') return IMAGEM_PADRAO;
  const limpa = url.trim();
  if (
    /^https?:\/\//i.test(limpa) ||
    limpa.startsWith('./') ||
    /^data:image\/(jpeg|png|webp|gif);base64,[a-z0-9+/=]+$/i.test(limpa)
  ) {
    return limpa;
  }
  return IMAGEM_PADRAO;
}

/* ==========================================================================
   BLOCO 4B: IMAGENS (foto da galeria/PC OU link colado)
   ========================================================================== */

/**
 * Corrige os formatos de link que mais falham quando colados.
 * @param {string} texto
 * @returns {string | null} link utilizável, '' se vazio ou null se inválido.
 */
function normalizarLinkImagem(texto) {
  let link = String(texto || '').trim();
  if (!link) return '';
  if (link.startsWith('./') || /^data:/i.test(link)) {
    return obterUrlImagemSegura(link) === link ? link : null;
  }
  if (/\s/.test(link)) return null;

  // Sem "https://" na frente (ex.: www.site.com/foto.jpg)
  if (link.startsWith('//')) link = `https:${link}`;
  else if (!/^[a-z][a-z0-9+.-]*:/i.test(link)) link = `https://${link}`;

  let url;
  try {
    url = new URL(link);
  } catch (erro) {
    return null;
  }
  if (!['http:', 'https:'].includes(url.protocol) || !url.hostname.includes('.')) return null;

  const host = url.hostname.replace(/^www\./, '');

  // Resultado do Google Imagens: o endereço real vem no parâmetro "imgurl"
  if (/^google\./.test(host) && url.pathname === '/imgres') {
    return normalizarLinkImagem(url.searchParams.get('imgurl')) || null;
  }

  // Compartilhamento do Google Drive (o arquivo precisa estar público)
  if (host === 'drive.google.com') {
    const encontrado = url.pathname.match(/\/file\/d\/([\w-]+)/);
    const idArquivo = encontrado ? encontrado[1] : url.searchParams.get('id');
    if (idArquivo) {
      return `https://drive.google.com/thumbnail?id=${encodeURIComponent(idArquivo)}&sz=w800`;
    }
  }

  if (host === 'dropbox.com') {
    url.searchParams.delete('dl');
    url.searchParams.set('raw', '1');
  }

  // Página de arquivo do GitHub -> arquivo bruto
  if (host === 'github.com' && url.pathname.includes('/blob/')) {
    url.searchParams.set('raw', 'true');
  }

  return url.href;
}

/** Lê um arquivo local com FileReader e devolve a string "data:...". */
function lerArquivo(arquivo) {
  return new Promise((resolver, rejeitar) => {
    const leitor = new FileReader();
    leitor.onload = () => resolver(leitor.result);
    leitor.onerror = () => rejeitar(new Error('Não foi possível ler o arquivo.'));
    leitor.readAsDataURL(arquivo);
  });
}

function carregarImagem(origem) {
  return new Promise((resolver, rejeitar) => {
    const imagem = new Image();
    imagem.onload = () => resolver(imagem);
    imagem.onerror = () => rejeitar(new Error('Formato não suportado. Use JPG, PNG ou WebP.'));
    imagem.src = origem;
  });
}

/**
 * Valida o arquivo, reduz para no máximo 800x800 (mantendo a proporção)
 * e devolve a foto em Base64 (JPEG) para caber no localStorage.
 * @param {File} arquivo
 * @returns {Promise<string>}
 */
async function processarFotoLocal(arquivo) {
  if (!arquivo.type.startsWith('image/')) throw new Error('Escolha um arquivo de imagem.');
  if (arquivo.size > TAMANHO_MAXIMO_ARQUIVO) throw new Error('A foto passa de 2 MB. Escolha uma menor.');

  const imagem = await carregarImagem(await lerArquivo(arquivo));
  if (!imagem.width || !imagem.height) throw new Error('Não foi possível ler as dimensões da imagem.');

  const escala = Math.min(1, LADO_MAXIMO_FOTO / Math.max(imagem.width, imagem.height));
  const tela = document.createElement('canvas');
  tela.width = Math.max(1, Math.round(imagem.width * escala));
  tela.height = Math.max(1, Math.round(imagem.height * escala));

  const contexto = tela.getContext('2d');
  contexto.fillStyle = '#ffffff'; // JPEG não tem transparência
  contexto.fillRect(0, 0, tela.width, tela.height);
  contexto.drawImage(imagem, 0, 0, tela.width, tela.height);

  return tela.toDataURL('image/jpeg', 0.82);
}

/**
 * Liga os dois métodos de inserção (arquivo e link) a uma pré-visualização.
 * O último método usado é o que vale.
 */
function criarSeletorImagem({ idArquivo, idLink, idPrevia, idAviso, idRemover }) {
  const el = (id) => document.getElementById(id);
  let fotoLocal = '';
  let processando = false;
  let versao = 0; // descarta respostas atrasadas depois de limpar ou trocar a foto

  function avisar(mensagem, erro = false) {
    const aviso = el(idAviso);
    aviso.textContent = mensagem;
    aviso.classList.toggle('hidden', !mensagem);
    aviso.classList.toggle('text-rose-600', erro);
    aviso.classList.toggle('text-slate-500', !erro);
  }

  function mostrarPrevia(origem, mensagemOk = '') {
    const imagem = el(`${idPrevia}-img`);
    el(idPrevia).classList.toggle('hidden', !origem);
    imagem.classList.remove('hidden');
    imagem.onload = null;
    imagem.onerror = null;

    if (!origem) {
      imagem.removeAttribute('src');
      return;
    }

    imagem.onload = () => avisar(mensagemOk);
    imagem.onerror = () => {
      imagem.classList.add('hidden');
      avisar('Esse link não abriu como imagem. Use "Copiar endereço da imagem". Se salvar assim, aparecerá a imagem padrão.', true);
    };
    imagem.src = origem;
  }

  /** Preenche o seletor com o valor já salvo (ou limpa tudo). */
  function definir(valor) {
    versao += 1;
    processando = false;
    const salvo = String(valor || '');
    fotoLocal = salvo.startsWith('data:') ? salvo : '';
    el(idArquivo).value = '';
    el(idLink).value = fotoLocal ? '' : salvo;
    avisar('');
    mostrarPrevia(salvo ? obterUrlImagemSegura(salvo) : '');
  }

  el(idArquivo).addEventListener('change', async () => {
    const arquivo = el(idArquivo).files[0];
    el(idArquivo).value = ''; // permite escolher o mesmo arquivo de novo
    if (!arquivo) return;

    versao += 1;
    const atual = versao;
    processando = true;
    avisar('Preparando a foto...');

    try {
      const resultado = await processarFotoLocal(arquivo);
      if (atual !== versao) return;
      fotoLocal = resultado;
      el(idLink).value = '';
      mostrarPrevia(fotoLocal, 'Foto pronta. Salve o formulário para guardar.');
    } catch (erro) {
      if (atual !== versao) return;
      avisar(erro.message, true);
      mostrarSnackBar(erro.message);
    }
    processando = false;
  });

  // Digitar um link substitui a foto local. O teste roda logo após colar/digitar:
  // se rodasse ao sair do campo, a prévia empurraria o botão e engoliria o clique.
  el(idLink).addEventListener('input', () => {
    versao += 1;
    const atual = versao;
    processando = false;
    fotoLocal = '';
    mostrarPrevia('');
    avisar('');

    setTimeout(() => {
      if (atual !== versao) return;
      const link = normalizarLinkImagem(el(idLink).value);
      if (link === null) avisar('Link inválido. Cole o endereço completo da imagem.', true);
      else if (link) mostrarPrevia(link, 'Link funcionando.');
    }, 400);
  });

  el(idRemover).addEventListener('click', () => definir(''));

  return {
    definir,
    /** @returns {string | null} valor a salvar, ou null se não for possível salvar agora. */
    obterValor() {
      if (processando) {
        mostrarSnackBar('Aguarde: a foto ainda está sendo preparada.');
        return null;
      }
      if (fotoLocal) return fotoLocal;

      const link = normalizarLinkImagem(el(idLink).value);
      if (link === null) {
        mostrarSnackBar('Link de imagem inválido.');
        el(idLink).focus();
      }
      return link;
    }
  };
}

let seletorImagemServico = null;
let seletorFotoPerfil = null;

/** Filtra a Home por categoria. Tocar de novo na ativa remove o filtro. */
function filtrarCategoria(categoria) {
  categoriaAtiva = categoriaAtiva === categoria ? '' : categoria;
  atualizarBotoesFiltro();
  renderizarLista();
}

/** Ordena por 'preco' ou 'avaliacao'. Tocar de novo volta à ordem de cadastro. */
function ordenarPor(criterio) {
  ordenacaoAtiva = ordenacaoAtiva === criterio ? '' : criterio;
  atualizarBotoesFiltro();
  renderizarLista();
}

function atualizarBotoesFiltro() {
  document.querySelectorAll('.card-categoria').forEach((botao) => {
    botao.setAttribute('aria-pressed', String(botao.dataset.categoria === categoriaAtiva));
  });
  document.getElementById('ordem-preco').setAttribute('aria-pressed', String(ordenacaoAtiva === 'preco'));
  document.getElementById('ordem-avaliacao').setAttribute('aria-pressed', String(ordenacaoAtiva === 'avaliacao'));
}

/** Devolve uma cópia ordenada da lista de serviços. */
function ordenarServicos(lista, avaliacoes) {
  const copia = [...lista];

  if (ordenacaoAtiva === 'preco') {
    copia.sort((a, b) => {
      const precoA = extrairPreco(a.preco);
      const precoB = extrairPreco(b.preco);
      if (precoA === precoB) return 0;
      return precoA < precoB ? -1 : 1;
    });
  } else if (ordenacaoAtiva === 'avaliacao') {
    copia.sort((a, b) => {
      const notaA = obterNota(a.id, avaliacoes);
      const notaB = obterNota(b.id, avaliacoes);
      // Maior média primeiro; empate decide pela quantidade de avaliações
      return notaB.media - notaA.media || notaB.total - notaA.total;
    });
  }

  return copia;
}

/**
 * Renderiza o catálogo (Cliente) ou o painel (Prestador).
 * @param {string} [filtro] - Texto da busca.
 */
function renderizarLista(filtro) {
  const usuario = obterUsuarioLogado();
  if (!usuario) return;

  const campoBusca = document.getElementById('campo-busca');
  const textoBusca = typeof filtro === 'string' ? filtro : campoBusca.value;
  const termo = normalizarTexto(textoBusca);
  const prestador = obterModo() === 'prestador';

  const containerLista = document.getElementById('lista-itens');
  const estadoVazio = document.getElementById('estado-vazio');
  const estadoVazioTitulo = document.getElementById('estado-vazio-titulo');
  const estadoVazioTexto = document.getElementById('estado-vazio-texto');
  const btnAtalhoCadastro = document.getElementById('btn-atalho-cadastro');
  const contadorItens = document.getElementById('contador-itens');
  const statusFiltro = document.getElementById('status-filtro');

  const todos = carregarItens();
  const base = prestador
    ? todos.filter((item) => ehProprietario(usuario, item))
    : todos.filter((item) => item.ativo !== false);

  contadorItens.textContent = base.length === 1 ? '1 serviço' : `${base.length} serviços`;

  if (prestador) {
    const ativos = base.filter((item) => item.ativo !== false).length;
    const pendentes = carregarLista(CHAVE_AGENDAMENTOS).filter(
      (ag) => String(ag.prestadorId) === String(usuario.id) && ag.status === 'pendente'
    ).length;

    document.getElementById('painel-ativos').textContent = ativos;
    document.getElementById('painel-pausados').textContent = base.length - ativos;
    document.getElementById('painel-pendentes').textContent = pendentes;
  }

  const avaliacoes = carregarLista(CHAVE_AVALIACOES);
  let filtrados = base.filter((item) => {
    const combinaCategoria = prestador || !categoriaAtiva || item.categoria === categoriaAtiva;
    const combinaTexto =
      !termo ||
      normalizarTexto(item.titulo).includes(termo) ||
      normalizarTexto(item.descricao).includes(termo);
    return combinaCategoria && combinaTexto;
  });

  if (!prestador) filtrados = ordenarServicos(filtrados, avaliacoes);

  const temFiltro = Boolean(termo || (!prestador && categoriaAtiva));
  if (temFiltro) {
    statusFiltro.textContent = `${filtrados.length} encontrado(s)`;
    statusFiltro.classList.remove('hidden');
  } else {
    statusFiltro.classList.add('hidden');
  }

  if (filtrados.length === 0) {
    containerLista.innerHTML = '';
    estadoVazio.classList.remove('hidden');

    if (temFiltro) {
      estadoVazioTitulo.textContent = 'Nenhum resultado encontrado';
      estadoVazioTexto.textContent = 'Tente outro termo ou outra categoria.';
      btnAtalhoCadastro.classList.add('hidden');
    } else if (prestador) {
      estadoVazioTitulo.textContent = 'Você ainda não tem anúncios';
      estadoVazioTexto.textContent = 'Publique seu primeiro serviço para começar a receber pedidos.';
      btnAtalhoCadastro.classList.remove('hidden');
    } else {
      estadoVazioTitulo.textContent = 'Nenhum serviço disponível';
      estadoVazioTexto.textContent = 'Ainda não há serviços publicados.';
      btnAtalhoCadastro.classList.add('hidden');
    }

    atualizarIcones();
    return;
  }

  estadoVazio.classList.add('hidden');
  containerLista.innerHTML = filtrados
    .map((item) => montarCardServico(item, usuario, prestador, avaliacoes))
    .join('');
  atualizarIcones();
}

/** Gera o HTML de um card de serviço. */
function montarCardServico(item, usuario, prestador, avaliacoes) {
  const idSeguro = escaparHTML(String(item.id));
  const tituloSeguro = escaparHTML(item.titulo);
  const imagemSegura = escaparHTML(imagemDoServico(item));
  const pausado = item.ativo === false;

  const acoesPrestador = prestador
    ? `
      <div class="grid grid-cols-3 gap-2 mt-3 pt-3 border-t borda-suave">
        <button type="button" onclick="event.stopPropagation(); editarServico('${idSeguro}')"
          class="btn-suave py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1">
          <i data-lucide="pencil" class="w-3.5 h-3.5"></i> Editar
        </button>
        <button type="button" onclick="event.stopPropagation(); alternarStatusServico('${idSeguro}')"
          class="btn-suave py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1">
          <i data-lucide="${pausado ? 'play' : 'pause'}" class="w-3.5 h-3.5"></i> ${pausado ? 'Ativar' : 'Desativar'}
        </button>
        <button type="button" onclick="event.stopPropagation(); excluirItem('${idSeguro}')"
          class="py-2 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 inline-flex items-center justify-center gap-1">
          <i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Excluir
        </button>
      </div>`
    : '';

  return `
    <article
      tabindex="0"
      onclick="abrirDetalhes('${idSeguro}')"
      onkeydown="if (event.key === 'Enter' && event.target === this) abrirDetalhes('${idSeguro}')"
      class="cartao rounded-2xl p-3.5 shadow-sm hover:shadow-md transition-all cursor-pointer animar-entrada"
    >
      <div class="flex gap-3.5 items-center ${pausado ? 'opacity-60' : ''}">
        <img
          src="${imagemSegura}"
          alt="${tituloSeguro}"
          loading="lazy"
          referrerpolicy="no-referrer"
          onerror="this.onerror=null; this.src='${imagemPadraoServico(item)}';"
          class="w-20 h-20 rounded-xl object-cover bg-tema-detalhe shrink-0"
        />

        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-1.5 flex-wrap mb-1">
            <span class="selo-categoria">${escaparHTML(item.categoria || '')}</span>
            ${item.selo ? `<span class="selo-categoria">✔ ${escaparHTML(item.selo)}</span>` : ''}
            ${pausado ? '<span class="selo-categoria">Pausado</span>' : ''}
            ${!prestador && ehProprietario(usuario, item) ? '<span class="selo-categoria">Seu anúncio</span>' : ''}
          </div>
          <h3 class="text-sm font-bold text-slate-800 truncate">${tituloSeguro}</h3>
          <p class="text-xs text-slate-500 leading-relaxed texto-duas-linhas mb-1.5">
            ${escaparHTML(item.descricao)}
          </p>
          <div class="flex items-center justify-between gap-2">
            <span class="text-tema-primario text-sm font-bold truncate">${escaparHTML(item.preco || 'A combinar')}</span>
            <span class="text-tema-secundario text-[11px] font-semibold shrink-0">${formatarNota(obterNota(item.id, avaliacoes))}</span>
          </div>
        </div>
      </div>
      ${acoesPrestador}
    </article>
  `;
}

/* ==========================================================================
   BLOCO 5: AÇÕES CRUD DE SERVIÇOS (Update App State + Show Snack Bar)
   ========================================================================== */

/**
 * Exibe a notificação flutuante na parte inferior da tela.
 * @param {string} mensagem
 */
function mostrarSnackBar(mensagem) {
  const snackbar = document.getElementById('snackbar');
  const texto = document.getElementById('snackbar-texto');

  if (!snackbar || !texto) return;

  texto.textContent = mensagem;
  snackbar.classList.remove('snackbar-oculto');
  snackbar.classList.add('snackbar-visivel');

  // Cancela o temporizador anterior caso o usuário faça ações rápidas
  if (temporizadorSnackBar) clearTimeout(temporizadorSnackBar);

  temporizadorSnackBar = setTimeout(() => {
    snackbar.classList.remove('snackbar-visivel');
    snackbar.classList.add('snackbar-oculto');
  }, 3000);
}

/** Volta o formulário para o estado "novo serviço". */
function limparFormularioServico() {
  idServicoEmEdicao = null;
  document.getElementById('form-cadastro').reset();
  if (seletorImagemServico) seletorImagemServico.definir('');
  document.getElementById('titulo-form-servico').textContent = 'Novo Serviço';
  document.getElementById('texto-btn-salvar-servico').textContent = 'Publicar Serviço';
}

function abrirNovoServico() {
  if (idServicoEmEdicao) limparFormularioServico();
  mostrarTela('cadastro');
}

function cancelarCadastro() {
  limparFormularioServico();
  mostrarTela('home');
}

/** Carrega um anúncio próprio no formulário para edição. */
function editarServico(id) {
  const item = buscarServico(id);
  if (!ehProprietario(obterUsuarioLogado(), item)) return;

  limparFormularioServico();
  mostrarTela('cadastro');

  idServicoEmEdicao = item.id;
  document.getElementById('CampoTitulo').value = item.titulo || '';
  document.getElementById('CampoCategoria').value = CATEGORIAS.includes(item.categoria) ? item.categoria : '';
  document.getElementById('CampoDescricao').value = item.descricao || '';
  document.getElementById('CampoPreco').value = item.preco || '';
  seletorImagemServico.definir(item.imagem);
  document.getElementById('titulo-form-servico').textContent = 'Editar Serviço';
  document.getElementById('texto-btn-salvar-servico').textContent = 'Salvar Alterações';
}

/** Ativa ou desativa (pausa) um anúncio próprio. */
function alternarStatusServico(id) {
  const usuario = obterUsuarioLogado();
  const lista = carregarItens();
  const item = lista.find((registro) => String(registro.id) === String(id));
  if (!ehProprietario(usuario, item)) return;

  item.ativo = item.ativo === false;
  if (!salvarItens(lista)) return;
  renderizarLista();
  mostrarSnackBar(item.ativo ? 'Anúncio ativado.' : 'Anúncio desativado: não aparece para clientes.');
}

/**
 * Cria ou atualiza um serviço a partir do formulário.
 * @param {SubmitEvent} evento
 */
function cadastrarItem(evento) {
  evento.preventDefault();

  const usuario = obterUsuarioLogado();
  if (!usuario) return;

  const campoTitulo = document.getElementById('CampoTitulo');
  const campoCategoria = document.getElementById('CampoCategoria');
  const campoDescricao = document.getElementById('CampoDescricao');

  const titulo = campoTitulo.value.trim();
  const categoria = campoCategoria.value;
  const descricao = campoDescricao.value.trim();
  const preco = document.getElementById('CampoPreco').value.trim();

  if (!titulo) {
    mostrarSnackBar('Por favor, preencha o título do serviço.');
    campoTitulo.focus();
    return;
  }

  if (!CATEGORIAS.includes(categoria)) {
    mostrarSnackBar('Escolha uma categoria.');
    campoCategoria.focus();
    return;
  }

  if (!descricao) {
    mostrarSnackBar('Por favor, preencha a descrição do serviço.');
    campoDescricao.focus();
    return;
  }

  const imagem = seletorImagemServico.obterValor();
  if (imagem === null) return;

  const dados = { titulo, categoria, descricao, preco, imagem };
  let lista = carregarItens();
  const editando = Boolean(idServicoEmEdicao);

  if (editando) {
    const original = lista.find((item) => item.id === idServicoEmEdicao);
    if (!ehProprietario(usuario, original)) return;

    lista = lista.map((item) => (item.id === idServicoEmEdicao ? { ...item, ...dados } : item));
  } else {
    lista.unshift({
      id: Date.now().toString(),
      prestadorId: usuario.id,
      ...dados,
      ativo: true,
      criadoEm: new Date().toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    });
  }

  // Se não couber no navegador, o formulário continua preenchido
  if (!salvarItens(lista)) return;
  limparFormularioServico();
  document.getElementById('campo-busca').value = '';
  mostrarTela('home');
  mostrarSnackBar(editando ? 'Serviço atualizado!' : 'Serviço publicado com sucesso!');
}

/**
 * Remove um serviço próprio após confirmação e cancela pedidos em aberto.
 * @param {string} id
 */
function excluirItem(id) {
  const item = buscarServico(id);
  if (!ehProprietario(obterUsuarioLogado(), item)) {
    mostrarSnackBar('Apenas o dono pode excluir este anúncio.');
    return;
  }

  const confirmou = window.confirm('Tem certeza que deseja excluir este serviço?');
  if (!confirmou) return;

  if (!salvarItens(carregarItens().filter((registro) => String(registro.id) !== String(id)))) return;

  const agendamentos = carregarLista(CHAVE_AGENDAMENTOS).map((ag) =>
    ag.servicoId === item.id && (ag.status === 'pendente' || ag.status === 'confirmado')
      ? { ...ag, status: 'cancelado' }
      : ag
  );
  salvarLista(CHAVE_AGENDAMENTOS, agendamentos);

  if (idServicoEmEdicao === item.id) limparFormularioServico();
  fecharDetalhes();
  renderizarLista();
  mostrarSnackBar('Serviço removido!');
}

/* ==========================================================================
   BLOCO 5B: AGENDAMENTO COM PREVENÇÃO DE CONFLITO
   ========================================================================== */

/** Um horário está ocupado se o prestador já tem pedido não cancelado nele. */
function horarioOcupado(prestadorId, data, hora) {
  return carregarLista(CHAVE_AGENDAMENTOS).some(
    (ag) =>
      String(ag.prestadorId) === String(prestadorId) &&
      ag.data === data &&
      ag.hora === hora &&
      ag.status !== 'cancelado'
  );
}

function horarioPassado(data, hora) {
  return new Date(`${data}T${hora}:00`) <= new Date();
}

function abrirAgendamento(servicoId) {
  const servico = buscarServico(servicoId);
  if (!podeContratar(obterUsuarioLogado(), servico)) {
    mostrarSnackBar('Você não pode contratar este anúncio.');
    return;
  }

  const campoData = document.getElementById('agenda-data');
  campoData.min = dataLocalISO();
  const amanha = new Date();
  amanha.setDate(amanha.getDate() + 1);
  campoData.value = dataLocalISO(amanha);

  atualizarHorarios();
  const bloco = document.getElementById('bloco-agendamento');
  bloco.classList.remove('hidden');
  bloco.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/** Preenche o seletor de horários, desabilitando ocupados e passados. */
function atualizarHorarios() {
  const servico = buscarServico(idServicoAberto);
  if (!servico) return;

  const data = document.getElementById('agenda-data').value;
  const seletor = document.getElementById('agenda-hora');

  seletor.innerHTML = HORARIOS_ATENDIMENTO.map((hora) => {
    const ocupado = data && horarioOcupado(servico.prestadorId, data, hora);
    const passado = data && horarioPassado(data, hora);
    const rotulo = ocupado ? `${hora} (ocupado)` : hora;
    return `<option value="${hora}" ${ocupado || passado ? 'disabled' : ''}>${rotulo}</option>`;
  }).join('');

  const livre = seletor.querySelector('option:not([disabled])');
  seletor.value = livre ? livre.value : '';
}

function confirmarAgendamento() {
  const usuario = obterUsuarioLogado();
  const servico = buscarServico(idServicoAberto);

  if (!podeContratar(usuario, servico)) {
    mostrarSnackBar('Você não pode contratar este anúncio.');
    return;
  }

  const data = document.getElementById('agenda-data').value;
  const hora = document.getElementById('agenda-hora').value;

  if (!data || !hora) {
    mostrarSnackBar('Escolha uma data e um horário disponíveis.');
    return;
  }

  if (horarioPassado(data, hora)) {
    mostrarSnackBar('Esse horário já passou.');
    atualizarHorarios();
    return;
  }

  // Confere de novo na hora de gravar, para impedir choque de horários
  if (horarioOcupado(servico.prestadorId, data, hora)) {
    mostrarSnackBar('Horário já reservado. Escolha outro.');
    atualizarHorarios();
    return;
  }

  const agendamentos = carregarLista(CHAVE_AGENDAMENTOS);
  agendamentos.push({
    id: `ag_${Date.now()}`,
    servicoId: servico.id,
    servicoTitulo: servico.titulo,
    clienteId: usuario.id,
    prestadorId: servico.prestadorId,
    data,
    hora,
    status: 'pendente',
    avaliado: false
  });

  if (!salvarLista(CHAVE_AGENDAMENTOS, agendamentos)) return;

  fecharDetalhes();
  mostrarTela('agenda');
  mostrarSnackBar('Pedido de agendamento enviado!');
}

function renderizarAgenda() {
  const usuario = obterUsuarioLogado();
  if (!usuario) return;

  const prestador = obterModo() === 'prestador';
  const campoDono = prestador ? 'prestadorId' : 'clienteId';
  const lista = carregarLista(CHAVE_AGENDAMENTOS)
    .filter((ag) => String(ag[campoDono]) === String(usuario.id))
    .sort((a, b) => `${a.data}${a.hora}`.localeCompare(`${b.data}${b.hora}`));

  const container = document.getElementById('lista-agenda');

  if (lista.length === 0) {
    container.innerHTML = `<p class="cartao rounded-2xl p-6 text-sm text-slate-500 text-center">
      ${prestador ? 'Nenhum pedido recebido ainda.' : 'Você ainda não agendou nenhum serviço.'}
    </p>`;
    return;
  }

  const botao = (id, status, rotulo, classe) =>
    `<button type="button" onclick="alterarStatusAgendamento('${id}', '${status}')"
       class="${classe} flex-1 py-2 rounded-xl text-xs font-semibold">${rotulo}</button>`;

  container.innerHTML = lista
    .map((ag) => {
      const id = escaparHTML(ag.id);
      const aberto = ag.status === 'pendente' || ag.status === 'confirmado';
      let acoes = '';

      if (prestador && ag.status === 'pendente') acoes += botao(id, 'confirmado', 'Confirmar', 'btn-tema');
      if (prestador && ag.status === 'confirmado') acoes += botao(id, 'concluido', 'Concluir', 'btn-tema');
      if (aberto) acoes += botao(id, 'cancelado', 'Cancelar', 'btn-suave');

      const avaliacao =
        !prestador && ag.status === 'concluido' && !ag.avaliado
          ? `
            <div class="mt-3 pt-3 border-t borda-suave space-y-2">
              <label class="block text-xs font-semibold text-slate-600">
                Sua nota
                <select id="nota-${id}" class="input-tema campo w-full rounded-xl px-2.5 py-2 text-sm mt-1">
                  <option value="5">★★★★★ (5)</option>
                  <option value="4">★★★★ (4)</option>
                  <option value="3">★★★ (3)</option>
                  <option value="2">★★ (2)</option>
                  <option value="1">★ (1)</option>
                </select>
              </label>
              <input id="comentario-${id}" type="text" maxlength="200" aria-label="Comentário"
                placeholder="Comentário (opcional)" class="input-tema campo w-full rounded-xl px-3 py-2 text-sm" />
              <button type="button" onclick="enviarAvaliacao('${id}')"
                class="btn-destaque w-full py-2 rounded-xl text-xs font-bold">Enviar avaliação</button>
            </div>`
          : '';

      const outroNome = nomeDoUsuario(prestador ? ag.clienteId : ag.prestadorId);

      return `
        <article class="cartao rounded-2xl p-3.5 shadow-sm">
          <div class="flex items-start justify-between gap-2">
            <h3 class="text-sm font-bold text-slate-800">${escaparHTML(ag.servicoTitulo)}</h3>
            <span class="selo-categoria shrink-0">${ROTULOS_STATUS[ag.status] || ''}</span>
          </div>
          <p class="text-xs text-slate-500 mt-1">${prestador ? 'Cliente' : 'Prestador'}: ${escaparHTML(outroNome)}</p>
          <p class="text-xs text-slate-600 font-semibold mt-1">${formatarDataBR(ag.data)} às ${escaparHTML(ag.hora)}</p>
          ${acoes ? `<div class="flex gap-2 mt-3">${acoes}</div>` : ''}
          ${avaliacao}
        </article>`;
    })
    .join('');
}

/** Muda o status respeitando quem é o participante (por ID) e a transição. */
function alterarStatusAgendamento(id, novoStatus) {
  const usuario = obterUsuarioLogado();
  const lista = carregarLista(CHAVE_AGENDAMENTOS);
  const ag = lista.find((registro) => registro.id === id);
  if (!usuario || !ag) return;

  const souPrestador = String(ag.prestadorId) === String(usuario.id);
  const souCliente = String(ag.clienteId) === String(usuario.id);
  const permitido =
    (novoStatus === 'confirmado' && souPrestador && ag.status === 'pendente') ||
    (novoStatus === 'concluido' && souPrestador && ag.status === 'confirmado') ||
    (novoStatus === 'cancelado' && (souPrestador || souCliente) &&
      (ag.status === 'pendente' || ag.status === 'confirmado'));

  if (!permitido) return;
  if (novoStatus === 'cancelado' && !window.confirm('Cancelar este agendamento?')) return;

  ag.status = novoStatus;
  if (!salvarLista(CHAVE_AGENDAMENTOS, lista)) return;

  renderizarAgenda();
  mostrarSnackBar(`Agendamento: ${ROTULOS_STATUS[novoStatus]}.`);
}

/** Só o cliente do agendamento concluído avalia, e uma única vez. */
function enviarAvaliacao(agendamentoId) {
  const usuario = obterUsuarioLogado();
  const agendamentos = carregarLista(CHAVE_AGENDAMENTOS);
  const ag = agendamentos.find((registro) => registro.id === agendamentoId);

  if (!usuario || !ag || ag.avaliado || ag.status !== 'concluido') return;
  if (String(ag.clienteId) !== String(usuario.id)) return;

  const avaliacoes = carregarLista(CHAVE_AVALIACOES);
  avaliacoes.push({
    id: `aval_${Date.now()}`,
    servicoId: ag.servicoId,
    autorId: usuario.id,
    autorNome: usuario.nome,
    nota: Number(document.getElementById(`nota-${agendamentoId}`).value),
    comentario: document.getElementById(`comentario-${agendamentoId}`).value.trim()
  });
  if (!salvarLista(CHAVE_AVALIACOES, avaliacoes)) return;

  ag.avaliado = true;
  salvarLista(CHAVE_AGENDAMENTOS, agendamentos);

  renderizarAgenda();
  mostrarSnackBar('Avaliação enviada. Obrigado!');
}

/* ==========================================================================
   BLOCO 5C: CHAT INTERNO (simulado, salvo no localStorage)
   ========================================================================== */

/** Cliente abre o chat a partir de um serviço. O dono é bloqueado por ID. */
function abrirChat(servicoId) {
  const usuario = obterUsuarioLogado();
  const servico = buscarServico(servicoId);

  if (!podeContratar(usuario, servico)) {
    mostrarSnackBar('Você não pode abrir chat neste anúncio.');
    return;
  }

  fecharDetalhes();
  exibirChat({
    servicoId: servico.id,
    servicoTitulo: servico.titulo,
    clienteId: usuario.id,
    prestadorId: servico.prestadorId
  });
}

function ehParticipante(usuario, conversa) {
  return Boolean(
    usuario &&
    conversa &&
    (String(conversa.clienteId) === String(usuario.id) ||
      String(conversa.prestadorId) === String(usuario.id))
  );
}

function encontrarConversa(lista, dados) {
  return lista.find(
    (c) =>
      c.servicoId === dados.servicoId &&
      String(c.clienteId) === String(dados.clienteId) &&
      String(c.prestadorId) === String(dados.prestadorId)
  );
}

/** Abre uma conversa já existente a partir da tela Mensagens. */
function abrirConversa(conversaId) {
  const conversa = carregarLista(CHAVE_CONVERSAS).find((c) => c.id === conversaId);
  if (!ehParticipante(obterUsuarioLogado(), conversa)) return;
  exibirChat(conversa);
}

function exibirChat(dados) {
  const usuario = obterUsuarioLogado();
  if (!ehParticipante(usuario, dados)) return;

  chatAtual = {
    servicoId: dados.servicoId,
    servicoTitulo: dados.servicoTitulo,
    clienteId: dados.clienteId,
    prestadorId: dados.prestadorId
  };

  const outroId = String(dados.clienteId) === String(usuario.id) ? dados.prestadorId : dados.clienteId;
  document.getElementById('chat-titulo').textContent = nomeDoUsuario(outroId);
  document.getElementById('chat-subtitulo').textContent = dados.servicoTitulo;
  document.getElementById('form-chat').reset();
  document.getElementById('modal-chat').classList.remove('hidden');

  renderizarMensagens();
  document.getElementById('chat-texto').focus();
  atualizarIcones();
}

function renderizarMensagens() {
  const usuario = obterUsuarioLogado();
  if (!usuario || !chatAtual) return;

  const conversa = encontrarConversa(carregarLista(CHAVE_CONVERSAS), chatAtual);
  const container = document.getElementById('chat-mensagens');

  container.innerHTML =
    conversa && conversa.mensagens.length
      ? conversa.mensagens
          .map((m) => {
            const minha = String(m.autorId) === String(usuario.id);
            return `<div class="balao ${minha ? 'balao-meu' : 'balao-outro'}">
              <p>${escaparHTML(m.texto)}</p>
              <p class="text-[10px] opacity-70 text-right">${escaparHTML(m.enviadoEm)}</p>
            </div>`;
          })
          .join('')
      : '<p class="text-xs text-slate-400 text-center mt-6">Envie a primeira mensagem para combinar os detalhes.</p>';

  container.scrollTop = container.scrollHeight;
}

function enviarMensagem(evento) {
  evento.preventDefault();

  const usuario = obterUsuarioLogado();
  const campo = document.getElementById('chat-texto');
  const texto = campo.value.trim();

  if (!texto || !ehParticipante(usuario, chatAtual)) return;
  if (String(chatAtual.clienteId) === String(chatAtual.prestadorId)) return;

  const conversas = carregarLista(CHAVE_CONVERSAS);
  let conversa = encontrarConversa(conversas, chatAtual);

  if (!conversa) {
    conversa = { id: `conv_${Date.now()}`, ...chatAtual, mensagens: [] };
    conversas.push(conversa);
  }

  conversa.mensagens.push({
    autorId: usuario.id,
    texto,
    enviadoEm: new Date().toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  });
  conversa.atualizadoEm = Date.now();

  if (!salvarLista(CHAVE_CONVERSAS, conversas)) return;

  campo.value = '';
  renderizarMensagens();
}

function fecharChat() {
  const modal = document.getElementById('modal-chat');
  if (modal) modal.classList.add('hidden');
  chatAtual = null;

  const telaMensagens = document.getElementById('tela-mensagens');
  if (telaMensagens && !telaMensagens.classList.contains('hidden')) renderizarConversas();
}

function renderizarConversas() {
  const usuario = obterUsuarioLogado();
  if (!usuario) return;

  const prestador = obterModo() === 'prestador';
  const campoDono = prestador ? 'prestadorId' : 'clienteId';
  const conversas = carregarLista(CHAVE_CONVERSAS)
    .filter((c) => String(c[campoDono]) === String(usuario.id))
    .sort((a, b) => (b.atualizadoEm || 0) - (a.atualizadoEm || 0));

  const container = document.getElementById('lista-conversas');

  if (conversas.length === 0) {
    container.innerHTML = '<p class="cartao rounded-2xl p-6 text-sm text-slate-500 text-center">Nenhuma conversa ainda.</p>';
    return;
  }

  container.innerHTML = conversas
    .map((c) => {
      const outroNome = nomeDoUsuario(prestador ? c.clienteId : c.prestadorId);
      const ultima = c.mensagens[c.mensagens.length - 1];
      return `
        <button type="button" onclick="abrirConversa('${escaparHTML(c.id)}')"
          class="cartao w-full text-left rounded-2xl p-3.5 shadow-sm">
          <span class="block text-sm font-bold text-slate-800 truncate">${escaparHTML(outroNome)}</span>
          <span class="block text-[11px] text-tema-secundario font-semibold truncate">${escaparHTML(c.servicoTitulo)}</span>
          <span class="block text-xs text-slate-500 truncate">${escaparHTML(ultima ? ultima.texto : '')}</span>
        </button>`;
    })
    .join('');
}

/* ==========================================================================
   BLOCO 6: AUTENTICAÇÃO LOCAL E PERFIL DO USUÁRIO (localStorage)
   ========================================================================== */

/** Marca o fluxo escolhido na tela de login. */
function selecionarFluxo(fluxo) {
  fluxoEscolhido = fluxo === 'prestador' ? 'prestador' : 'cliente';

  ['cliente', 'prestador'].forEach((nome) => {
    const botao = document.getElementById(`fluxo-${nome}`);
    const ativo = nome === fluxoEscolhido;
    botao.classList.toggle('card-fluxo-ativo', ativo);
    botao.setAttribute('aria-checked', String(ativo));
  });
}

function avisarSenhaEsquecida() {
  mostrarSnackBar('Versão Beta local: não há recuperação de senha. Crie outra conta.');
}

/**
 * Alterna entre "Entrar" e "Criar Conta" na tela de autenticação.
 * @param {'login' | 'registro'} aba
 * @param {boolean} [focar=true]
 */
function alternarAbaAuth(aba, focar = true) {
  const registro = aba === 'registro';

  document.getElementById('form-login').classList.toggle('hidden', registro);
  document.getElementById('form-registro').classList.toggle('hidden', !registro);
  document.getElementById('tab-registro').classList.toggle('hidden', registro);
  document.getElementById('tab-login').classList.toggle('hidden', !registro);

  if (focar) {
    document.getElementById(registro ? 'RegistroNome' : 'LoginEmail').focus();
  }
}

/** Alterna entre a tela de Login e o App conforme a sessão. */
function verificarAutenticacao() {
  const telaAuth = document.getElementById('tela-auth');
  const appLogado = document.getElementById('app-logado');
  const usuario = obterUsuarioLogado();

  // Zera o estado de tela para uma conta não herdar dados da outra
  resetarFiltros();
  limparFormularioServico();
  if (seletorFotoPerfil) seletorFotoPerfil.definir('');
  fecharDetalhes();
  fecharChat();

  if (usuario) {
    telaAuth.classList.add('hidden');
    appLogado.classList.remove('hidden');
    aplicarModoNaInterface();
    mostrarTela('home');
  } else {
    appLogado.classList.add('hidden');
    telaAuth.classList.remove('hidden');
    selecionarFluxo('cliente');
    alternarAbaAuth('login', false);
  }

  atualizarIcones();
}

/** Inicia a sessão já no fluxo escolhido. */
function iniciarSessao(usuario) {
  salvarUsuarioLogado(usuario);
  atualizarDadosUsuario({
    modoAtual: fluxoEscolhido,
    perfilProfissional: usuario.perfilProfissional || fluxoEscolhido === 'prestador'
  });
  verificarAutenticacao();
}

/**
 * Valida e-mail e senha e inicia a sessão.
 * @param {SubmitEvent} evento
 */
function fazerLogin(evento) {
  evento.preventDefault();

  const email = document.getElementById('LoginEmail').value.trim().toLowerCase();
  const senha = document.getElementById('LoginSenha').value;

  if (!email || !senha) {
    mostrarSnackBar('Preencha seu e-mail e sua senha para entrar.');
    return;
  }

  const encontrado = carregarUsuarios().find(
    (u) => (u.email || '').toLowerCase() === email && u.senha === senha
  );

  if (!encontrado) {
    mostrarSnackBar('E-mail ou senha incorretos. Tente novamente.');
    return;
  }

  document.getElementById('form-login').reset();
  iniciarSessao(encontrado);

  const primeiroNome = encontrado.nome.trim().split(' ')[0];
  mostrarSnackBar(`Bem-vindo(a), ${primeiroNome}!`);
}

/**
 * Cria uma conta única (serve para os dois fluxos) e entra no app.
 * @param {SubmitEvent} evento
 */
function registrarUsuario(evento) {
  evento.preventDefault();

  const nome = document.getElementById('RegistroNome').value.trim();
  const email = document.getElementById('RegistroEmail').value.trim().toLowerCase();
  const senha = document.getElementById('RegistroSenha').value;
  const bio = document.getElementById('RegistroBio').value.trim();
  const foto = normalizarLinkImagem(document.getElementById('RegistroFoto').value);

  if (!nome || !email || !senha) {
    mostrarSnackBar('Preencha nome, e-mail e senha para criar sua conta.');
    return;
  }

  if (!email.includes('@')) {
    mostrarSnackBar('Informe um endereço de e-mail válido.');
    return;
  }

  if (senha.length < 4) {
    mostrarSnackBar('A senha precisa ter pelo menos 4 caracteres.');
    return;
  }

  if (foto === null) {
    mostrarSnackBar('Link de foto inválido. Corrija ou deixe em branco.');
    return;
  }

  const usuarios = carregarUsuarios();
  const jaExiste = usuarios.some((u) => (u.email || '').toLowerCase() === email);

  if (jaExiste) {
    mostrarSnackBar('E-mail já cadastrado. Entre e escolha o fluxo desejado.');
    return;
  }

  const novoUsuario = {
    id: `user_${Date.now()}`,
    nome,
    email,
    senha,
    bio: bio || 'Usuário do ZELO',
    foto,
    criadoEm: `Membro desde ${new Date().toLocaleDateString('pt-BR')}`
  };

  usuarios.push(novoUsuario);
  if (!salvarUsuarios(usuarios)) return;

  document.getElementById('form-registro').reset();
  iniciarSessao(novoUsuario);
  mostrarSnackBar('Conta criada com sucesso!');
}

/** Preenche a tela de Perfil com os dados do usuário autenticado. */
function renderizarPerfil() {
  const usuario = obterUsuarioLogado();
  if (!usuario) return;

  const fotoEl = document.getElementById('perfil-foto');

  fotoEl.onerror = function () {
    this.onerror = null;
    this.src = IMAGEM_PADRAO;
  };
  fotoEl.src = obterUrlImagemSegura(normalizarLinkImagem(usuario.foto));

  document.getElementById('perfil-nome').textContent = usuario.nome;
  document.getElementById('perfil-email').textContent = usuario.email;
  document.getElementById('perfil-bio').textContent = usuario.bio || 'Sem descrição informada.';
  document.getElementById('perfil-data').textContent = usuario.criadoEm || 'Conta ativa';

  const total = carregarItens().filter((item) => ehProprietario(usuario, item)).length;
  document.getElementById('perfil-total-itens').textContent =
    total === 1 ? '1 anúncio seu' : `${total} anúncios seus`;

  // Preenche o formulário de edição com os valores atuais
  document.getElementById('PerfilNome').value = usuario.nome || '';
  document.getElementById('PerfilBio').value = usuario.bio || '';
  seletorFotoPerfil.definir(usuario.foto);
}

/**
 * Salva as alterações feitas na aba de Perfil.
 * @param {SubmitEvent} evento
 */
function atualizarPerfil(evento) {
  evento.preventDefault();

  const novoNome = document.getElementById('PerfilNome').value.trim();
  const novaBio = document.getElementById('PerfilBio').value.trim();

  if (!novoNome) {
    mostrarSnackBar('O nome não pode ficar em branco.');
    return;
  }

  const novaFoto = seletorFotoPerfil.obterValor();
  if (novaFoto === null) return;

  if (!atualizarDadosUsuario({ nome: novoNome, bio: novaBio || 'Usuário do ZELO', foto: novaFoto })) {
    return;
  }

  aplicarModoNaInterface();
  renderizarPerfil();
  mostrarSnackBar('Perfil atualizado com sucesso!');
}

/** Encerra a sessão e retorna para a tela de Login. */
function fazerLogout() {
  const confirmou = window.confirm('Deseja sair da sua conta?');
  if (!confirmou) return;

  localStorage.removeItem(CHAVE_SESSAO);
  verificarAutenticacao();
  mostrarSnackBar('Você saiu da conta.');
}

/* ==========================================================================
   BLOCO 7: INICIALIZAÇÃO DO APP E REGISTRO DO PWA (SERVICE WORKER)
   ========================================================================== */

/** Atualiza os ícones Lucide sem gerar erros caso o usuário esteja offline. */
function atualizarIcones() {
  if (typeof window.lucide !== 'undefined' && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

/**
 * Registra o Service Worker apenas em ambientes suportados
 * (HTTPS no GitHub Pages/Vercel ou localhost).
 */
function registrarServiceWorker() {
  const ambienteSeguro =
    window.location.protocol === 'https:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';

  if ('serviceWorker' in navigator && ambienteSeguro) {
    navigator.serviceWorker
      .register('./sw.js')
      .catch((erro) => {
        console.warn('Registro do Service Worker ignorado:', erro);
      });
  }
}

/** Ponto de entrada: executa assim que o HTML terminar de carregar. */
document.addEventListener('DOMContentLoaded', () => {
  // Garante contas demo e converte dados antigos
  carregarUsuarios();
  migrarDadosZelo();

  // Seletores de imagem (precisam existir antes da primeira renderização)
  seletorImagemServico = criarSeletorImagem({
    idArquivo: 'CampoArquivoImagem',
    idLink: 'CampoImagem',
    idPrevia: 'previa-servico',
    idAviso: 'aviso-imagem-servico',
    idRemover: 'remover-imagem-servico'
  });
  seletorFotoPerfil = criarSeletorImagem({
    idArquivo: 'PerfilArquivoFoto',
    idLink: 'PerfilFoto',
    idPrevia: 'previa-perfil',
    idAviso: 'aviso-foto-perfil',
    idRemover: 'remover-foto-perfil'
  });

  // 1. Formulários
  const formularios = {
    'form-login': fazerLogin,
    'form-registro': registrarUsuario,
    'form-perfil': atualizarPerfil,
    'form-cadastro': cadastrarItem,
    'form-chat': enviarMensagem
  };
  Object.entries(formularios).forEach(([id, funcao]) => {
    const formulario = document.getElementById(id);
    if (formulario) formulario.addEventListener('submit', funcao);
  });

  // 2. Busca em tempo real
  const campoBusca = document.getElementById('campo-busca');
  if (campoBusca) {
    campoBusca.addEventListener('input', (evento) => renderizarLista(evento.target.value));
  }

  // 3. Trocar a data recalcula os horários livres
  const campoData = document.getElementById('agenda-data');
  if (campoData) campoData.addEventListener('change', atualizarHorarios);

  // 4. Fecha os modais ao tocar no fundo escuro
  const fechamentos = { 'modal-detalhes': fecharDetalhes, 'modal-chat': fecharChat };
  Object.entries(fechamentos).forEach(([id, fechar]) => {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.addEventListener('click', (evento) => {
      if (evento.target === modal) fechar();
    });
  });

  // 5. Fecha os modais com a tecla ESC
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') {
      fecharDetalhes();
      fecharChat();
    }
  });

  // 6. Verifica a sessão e registra o PWA
  verificarAutenticacao();
  registrarServiceWorker();
});