
/* Área de Exercícios — integração com o sistema de fisioterapia */
(() => {
  'use strict';
    const CATEGORIAS = [
    'Cervical',
    'Ombros',
    'Braços',
    'Cotovelos',
    'Antebraços',
    'Punhos e mãos',
    'Coluna torácica',
    'Lombar',
    'Abdômen',
    'Pelve',
    'Quadril',
    'Coxas',
    'Joelhos',
    'Pernas',
    'Tornozelos e pés',
    'Equilíbrio e coordenação',
    'Alongamentos'
  ];


async function biblioteca(destino) {
  const { data, error } = await cliente()
    .from('exercise_library')
    .select('*')
    .eq('is_active', true)
    .order('category')
    .order('title');

  if (error) throw error;

  let categoriaAtual = 'Ombros';

  const categorias = [
    { valor: 'Cervical', nome: 'Cervical' },
    { valor: 'Ombros', nome: 'Ombros' },
    { valor: 'Braços', nome: 'Braços' },
    { valor: 'Cotovelos', nome: 'Cotovelos' },
    { valor: 'Antebraços', nome: 'Antebraços' },
    { valor: 'Punhos e mãos', nome: 'Punhos e mãos' },
    { valor: 'Coluna torácica', nome: 'Coluna torácica' },
    { valor: 'Lombar', nome: 'Lombar' },
    { valor: 'Abdômen', nome: 'Abdômen' },
    { valor: 'Pelve', nome: 'Pelve' },
    { valor: 'Quadril', nome: 'Quadril' },
    { valor: 'Coxas', nome: 'Coxas' },
    { valor: 'Joelhos', nome: 'Joelhos' },
    { valor: 'Pernas', nome: 'Pernas' },
    { valor: 'Tornozelos e pés', nome: 'Tornozelos e pés' },
    { valor: 'Equilíbrio e coordenação', nome: 'Equilíbrio e coordenação' },
    { valor: 'Alongamentos', nome: 'Alongamentos' }
  ];

  const normalizar = valor => String(valor || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  destino.innerHTML = `
    <div class="ex-card">
      <h3>Biblioteca oficial</h3>
      <p class="ex-muted">
        Exercícios organizados por região do corpo.
      </p>

      <div class="ex-tabs" id="official-categories">
        ${categorias.map(c => `
          <button
            class="ex-btn ${c.valor === categoriaAtual ? 'active' : ''}"
            data-category="${escapar(c.valor)}">
            ${escapar(c.nome)}
          </button>
        `).join('')}
      </div>

      <p class="ex-muted" id="official-count"></p>
    </div>

    <div class="ex-grid" id="official-list"></div>
  `;

  const desenhar = () => {
    const lista = (data || []).filter(r =>
      normalizar(r.category) === normalizar(categoriaAtual)
    );

    el('official-count').textContent =
      `${lista.length} exercício(s) encontrado(s)`;

    el('official-list').innerHTML = lista.length
      ? lista.map(r => `
          <article class="ex-card">
            <h3>${escapar(r.title)}</h3>
            <b>${escapar(r.category)}</b>
            <p>${escapar(r.description || '')}</p>

            <video
              class="ex-video"
              controls
              playsinline
              preload="metadata"
              src="${escapar(r.video_url)}">
            </video>

            ${r.attribution
              ? `<p class="ex-muted">Crédito: ${escapar(r.attribution)}</p>`
              : ''
            }

            <button class="ex-btn" data-add="${escapar(r.id)}">
              Adicionar ao programa
            </button>
          </article>
        `).join('')
      : `
        <div class="ex-card ex-muted">
          Ainda não há exercícios cadastrados nesta região.
        </div>
      `;

    el('official-list').querySelectorAll('[data-add]').forEach(b => {
      b.onclick = () => {
        const r = data.find(x => x.id === b.dataset.add);

        if (r) {
          selecionados.push({
            source: 'official',
            id: r.id,
            title: r.title,
            category: r.category
          });

          alert('Exercício adicionado à seleção.');
        }
      };
    });
  };

  el('official-categories')
    .querySelectorAll('[data-category]')
    .forEach(botao => {
      botao.onclick = () => {
        categoriaAtual = botao.dataset.category;

        el('official-categories')
          .querySelectorAll('[data-category]')
          .forEach(b => {
            b.classList.toggle('active', b === botao);
          });

        desenhar();
      };
    });

  desenhar();
}


  const LIMITE_VIDEO = 50 * 1024 * 1024;
  let abaAtual = 'official';
  let selecionados = [];
  let urlsPrivadas = new Map();

  const cliente = () => {
    if (typeof sb === 'undefined' || !sb) throw new Error('Conexão com Supabase não encontrada.');
    return sb;
  };

  const usuario = () => {
    if (typeof user === 'undefined' || !user) throw new Error('Faça login para acessar os exercícios.');
    return user;
  };

  const el = id => document.getElementById(id);

  const escapar = valor => String(valor ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  function iniciar() {
    if (el('exercise-page')) return;

    const estilo = document.createElement('style');
    estilo.textContent = `
      #exercise-page{padding:18px;color:var(--text,#eee)}
      #exercise-page .ex-card{background:var(--card,#191919);border:1px solid rgba(190,153,75,.28);border-radius:12px;padding:16px;margin:12px 0}
      #exercise-page .ex-tabs,#exercise-page .ex-actions{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
      #exercise-page .ex-btn{border:1px solid #a9853d;color:#f5d58b;background:#242018;border-radius:8px;padding:9px 13px;cursor:pointer}
      #exercise-page .ex-btn.active{background:#9b7837;color:#111}
      #exercise-page .ex-field{box-sizing:border-box;width:100%;padding:10px;margin:5px 0 12px;border-radius:8px;border:1px solid #555;background:#101010;color:inherit}
      #exercise-page .ex-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}
      #exercise-page .ex-video{width:100%;max-height:260px;background:#000;border-radius:9px}
      #exercise-page .ex-muted{opacity:.75;font-size:.92em}
      #exercise-page .ex-item{border:1px solid #555;border-radius:9px;padding:12px;margin:9px 0}
      @media(max-width:600px){#exercise-page{padding:10px}#exercise-page .ex-card{padding:12px}}
    `;
    document.head.appendChild(estilo);

    const links = [...document.querySelectorAll('aside a,nav a,.sidebar a,.nav a,button')];
    const agenda = links.find(n => /agenda/i.test(n.textContent || ''));

    if (agenda?.parentElement) {
      const link = document.createElement('a');
      link.href = '#';
      link.textContent = '▶ Exercícios';
      link.style.cssText = 'display:block;cursor:pointer';
      link.onclick = e => {
        e.preventDefault();
        window.showPage?.('exercicios');
        mostrarPagina();
      };
      agenda.parentElement.insertBefore(link, agenda.nextSibling);
    }

    const principal = document.querySelector('main') ||
      document.querySelector('#main-content') || document.body;

    const pagina = document.createElement('section');
    pagina.id = 'exercise-page';
    pagina.style.display = 'none';
    pagina.innerHTML = `
      <h2>▶ Biblioteca de exercícios</h2>
      <p class="ex-muted">Organize vídeos e monte programas para seus pacientes.</p>
      <div class="ex-tabs">
        <button class="ex-btn active" data-tab="official">Biblioteca oficial</button>
        <button class="ex-btn" data-tab="private">Meus vídeos</button>
        <button class="ex-btn" data-tab="program">Montar programa</button>
        <button class="ex-btn" data-tab="saved">Programas salvos</button>
      </div>
      <div id="exercise-content"></div>`;

    principal.appendChild(pagina);

    pagina.querySelectorAll('[data-tab]').forEach(botao => {
      botao.onclick = () => {
        abaAtual = botao.dataset.tab;
        pagina.querySelectorAll('[data-tab]').forEach(b =>
          b.classList.toggle('active', b === botao));
        renderizar();
      };
    });

    const original = window.showPage;
    if (typeof original === 'function' && !original.__exercicios) {
      const novo = function(paginaNome, ...args) {
        const resultado = original.call(this, paginaNome, ...args);
        if (el('exercise-page')) {
          if (/exercicios|exercises/i.test(String(paginaNome))) mostrarPagina();
          else el('exercise-page').style.display = 'none';
        }
        return resultado;
      };
      novo.__exercicios = true;
      window.showPage = novo;
    }
  }

  function mostrarPagina() {
    const pagina = el('exercise-page');
    if (!pagina) return;

    document.querySelectorAll('main > section,#main-content > section').forEach(s => {
      if (s.id !== 'exercise-page') s.style.display = 'none';
    });

    pagina.style.display = 'block';
    renderizar();
  }

  async function renderizar() {
    const destino = el('exercise-content');
    if (!destino) return;

    destino.innerHTML = '<div class="ex-card">Carregando...</div>';

    try {
      if (abaAtual === 'official') await biblioteca(destino);
      if (abaAtual === 'private') await meusVideos(destino);
      if (abaAtual === 'program') await montarPrograma(destino);
      if (abaAtual === 'saved') await programasSalvos(destino);
    } catch (erro) {
      destino.innerHTML = `<div class="ex-card">⚠️ ${escapar(erro.message || erro)}</div>`;
    }
  }

  

async function biblioteca(destino) {
  const { data, error } = await cliente()
    .from('exercise_library')
    .select('*')
    .eq('is_active', true)
    .order('category')
    .order('title');

  if (error) throw error;

  let categoriaAtual = 'Ombro';

  const categorias = [
    { valor: 'Ombro', nome: 'Ombros' },
    { valor: 'Lombar', nome: 'Lombar' },
    { valor: 'Quadril', nome: 'Quadril' },
    { valor: 'Mãos', nome: 'Mãos' },
    { valor: 'Joelho', nome: 'Joelho' },
    { valor: 'Tornozelo', nome: 'Tornozelo' }
  ];

  const normalizar = valor => String(valor || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  destino.innerHTML = `
    <div class="ex-card">
      <h3>Biblioteca oficial</h3>
      <p class="ex-muted">
        Exercícios organizados por região do corpo.
      </p>

      <div class="ex-tabs" id="official-categories">
        ${categorias.map(c => `
          <button
            class="ex-btn ${c.valor === categoriaAtual ? 'active' : ''}"
            data-category="${escapar(c.valor)}">
            ${escapar(c.nome)}
          </button>
        `).join('')}
      </div>

      <input
        class="ex-field"
        id="official-search"
        placeholder="Buscar nesta região..."
      >

      <p class="ex-muted" id="official-count"></p>
    </div>

    <div class="ex-grid" id="official-list"></div>
  `;

  const desenhar = () => {
    const busca = normalizar(el('official-search').value);

    const lista = (data || []).filter(r => {
      const correspondeCategoria =
        normalizar(r.category) === normalizar(categoriaAtual);

      const texto = normalizar(
        `${r.title} ${r.category} ${r.description || ''}`
      );

      return correspondeCategoria && texto.includes(busca);
    });

    el('official-count').textContent =
      `${lista.length} exercício(s) encontrado(s)`;

    el('official-list').innerHTML = lista.length
      ? lista.map(r => `
          <article class="ex-card">
            <h3>${escapar(r.title)}</h3>

            <b>${escapar(
              normalizar(r.category) === 'ombro'
                ? 'Ombros'
                : r.category
            )}</b>

            <p>${escapar(r.description || '')}</p>

            <video
              class="ex-video"
              controls
              playsinline
              preload="metadata"
              src="${escapar(r.video_url)}">
            </video>

            ${r.attribution
              ? `<p class="ex-muted">
                  Crédito: ${escapar(r.attribution)}
                </p>`
              : ''
            }

            <button class="ex-btn" data-add="${escapar(r.id)}">
              Adicionar ao programa
            </button>
          </article>
        `).join('')
      : `
        <div class="ex-card ex-muted">
          Ainda não há exercícios cadastrados nesta região.
        </div>
      `;

    el('official-list').querySelectorAll('[data-add]').forEach(b => {
      b.onclick = () => {
        const r = data.find(x => x.id === b.dataset.add);

        if (r) {
          selecionados.push({
            source: 'official',
            id: r.id,
            title: r.title,
            category: r.category
          });

          alert('Exercício adicionado à seleção.');
        }
      };
    });
  };

  el('official-search').oninput = desenhar;

  el('official-categories')
    .querySelectorAll('[data-category]')
    .forEach(botao => {
      botao.onclick = () => {
        categoriaAtual = botao.dataset.category;

        el('official-categories')
          .querySelectorAll('[data-category]')
          .forEach(b => {
            b.classList.toggle('active', b === botao);
          });

        el('official-search').value = '';
        desenhar();
      };
    });

  desenhar();
}



  async function urlAssinada(caminho) {
    const cache = urlsPrivadas.get(caminho);
    if (cache && cache.expira > Date.now()) return cache.url;

    const {data,error} = await cliente().storage
      .from('exercise-videos')
      .createSignedUrl(caminho,3600);

    if (error) throw error;

    urlsPrivadas.set(caminho,{
      url:data.signedUrl,
      expira:Date.now()+3500000
    });

    return data.signedUrl;
  }

  async function meusVideos(destino) {
    const eu = usuario();

    const {data:videos,error} = await cliente()
      .from('exercise_videos')
      .select('*')
      .eq('owner_id',eu.id)
      .order('created_at',{ascending:false});

    if (error) throw error;

    destino.innerHTML = `
      <div class="ex-card">
        <h3>Enviar vídeo particular</h3>
        <p class="ex-muted">Seus vídeos são privados. Limite de 50 MB por arquivo.</p>
        <label>Título<input class="ex-field" id="private-title" maxlength="120"></label>
        <label>Categoria<select class="ex-field" id="private-category">
          ${CATEGORIAS.map(c => `<option value="${escapar(c)}">${escapar(c)}</option>`).join('')}
        </select></label>
        <label>Descrição<textarea class="ex-field" id="private-description"></textarea></label>
        <label>Vídeo<input class="ex-field" id="private-file" type="file" accept="video/*"></label>
        <button class="ex-btn" id="private-upload">Enviar vídeo</button>
        <span id="private-status" class="ex-muted"></span>
      </div>
      <div class="ex-grid" id="private-list"></div>`;

    const lista = el('private-list');

    if (!videos?.length) {
      lista.innerHTML = '<div class="ex-card ex-muted">Você ainda não enviou vídeos.</div>';
    } else {
      const cards = await Promise.all(videos.map(async r => {
        const url = await urlAssinada(r.storage_path);
        return `
          <article class="ex-card">
            <h3>${escapar(r.title)}</h3>
            <b>${escapar(r.category)}</b>
            <p>${escapar(r.description || '')}</p>
            <video class="ex-video" controls playsinline preload="metadata" src="${escapar(url)}"></video>
            <div class="ex-actions">
              <button class="ex-btn" data-add="${escapar(r.id)}">Adicionar ao programa</button>
              <button class="ex-btn" data-delete="${escapar(r.id)}">Excluir</button>
            </div>
          </article>`;
      }));

      lista.innerHTML = cards.join('');
    }

    lista.querySelectorAll('[data-add]').forEach(b => {
      b.onclick = () => {
        const r = videos.find(x => x.id === b.dataset.add);
        if (r) {
          selecionados.push({source:'private',id:r.id,title:r.title,category:r.category});
          alert('Exercício adicionado à seleção.');
        }
      };
    });

    lista.querySelectorAll('[data-delete]').forEach(b => {
      b.onclick = async () => {
        const r = videos.find(x => x.id === b.dataset.delete);
        if (!r || !confirm(`Excluir "${r.title}"?`)) return;

        const {error:storageError} = await cliente().storage
          .from('exercise-videos').remove([r.storage_path]);

        if (storageError) {
          alert(storageError.message);
          return;
        }

        const {error:dbError} = await cliente()
          .from('exercise_videos')
          .delete().eq('id',r.id).eq('owner_id',eu.id);

        if (dbError) {
          alert(dbError.message);
          return;
        }

        renderizar();
      };
    });

    
el('private-upload').onclick = async () => {
  const arquivo = el('private-file').files?.[0];
  const titulo = el('private-title').value.trim();
  const status = el('private-status');
  const botao = el('private-upload');

  if (!titulo || !arquivo) {
    alert('Informe o título e selecione um vídeo.');
    return;
  }

  const extensao = (arquivo.name.split('.').pop() || 'mp4')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();

  const tiposPermitidos = ['mp4', 'mov', 'm4v', 'webm', '3gp'];

  if (!tiposPermitidos.includes(extensao)) {
    alert('Formato não suportado. Use MP4, MOV, M4V, WEBM ou 3GP.');
    return;
  }

  if (!arquivo.size || arquivo.size <= 0) {
    alert('O iPhone não disponibilizou o conteúdo do vídeo. Tente selecionar o vídeo novamente.');
    return;
  }

  if (arquivo.size > LIMITE_VIDEO) {
    alert('O vídeo ultrapassa o limite de 50 MB.');
    return;
  }

  const tiposPorExtensao = {
    mp4: 'video/mp4',
    mov: 'video/quicktime',
    m4v: 'video/x-m4v',
    webm: 'video/webm',
    '3gp': 'video/3gpp'
  };

  const tipoArquivo = arquivo.type || tiposPorExtensao[extensao];

  botao.disabled = true;
  status.textContent = ' Preparando vídeo...';

  try {
    // Lê o conteúdo do arquivo antes de enviar.
    const conteudo = await arquivo.arrayBuffer();

    if (!conteudo || conteudo.byteLength === 0) {
      throw new Error('O iPhone não conseguiu disponibilizar os dados do vídeo. Tente salvar o vídeo em Arquivos e selecioná-lo novamente.');
    }

    const identificador = crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

    const caminho = `${eu.id}/${identificador}.${extensao}`;

    status.textContent = ' Enviando vídeo...';

    const { error: uploadError } = await cliente()
      .storage
      .from('exercise-videos')
      .upload(caminho, conteudo, {
        upsert: false,
        contentType: tipoArquivo
      });

    if (uploadError) throw uploadError;

    status.textContent = ' Salvando informações...';

    const { error: insertError } = await cliente()
      .from('exercise_videos')
      .insert({
        owner_id: eu.id,
        title: titulo,
        category: el('private-category').value,
        description: el('private-description').value.trim(),
        storage_path: caminho
      });

    if (insertError) {
      await cliente().storage
        .from('exercise-videos')
        .remove([caminho]);

      throw insertError;
    }

    alert('Vídeo enviado com sucesso!');
    renderizar();

  } catch (erro) {
    console.error('Erro ao enviar vídeo:', erro);
    status.textContent = '';
    alert('Não foi possível enviar o vídeo: ' + (erro.message || erro));

  } finally {
    botao.disabled = false;
  }
};
    
  }

  


async function programasSalvos(destino) {
  const eu = usuario();

  const { data: programas, error } = await cliente()
    .from('exercise_programs')
    .select('*')
    .eq('owner_id', eu.id)
    .order('created_at', { ascending: false });

  if (error) throw error;

  destino.innerHTML = `
    <div class="ex-card">
      <h3>Programas salvos</h3>
      <p class="ex-muted">Acompanhe os exercícios realizados pelos pacientes, edite e compartilhe os programas.</p>
    </div>
    <div id="saved-program-list"></div>
    <div id="saved-program-editor"></div>`;

  const lista = el('saved-program-list');
  const editor = el('saved-program-editor');

  if (!programas?.length) {
    lista.innerHTML = `
      <div class="ex-card">
        <p class="ex-muted">Você ainda não criou nenhum programa.</p>
      </div>`;
    return;
  }

  const idsProgramas = programas.map(p => p.id);
  const idsPacientes = [...new Set(programas.map(p => p.patient_id))];

  const { data: pacientes, error: erroPacientes } = await cliente()
    .from('patients')
    .select('id,name')
    .in('id', idsPacientes)
    .eq('owner_id', eu.id);

  if (erroPacientes) throw erroPacientes;

  const nomes = new Map((pacientes || []).map(p => [p.id, p.name]));

  // Busca todos os exercícios dos programas.
  const { data: todosItens, error: erroItens } = await cliente()
    .from('exercise_program_items')
    .select('*')
    .in('program_id', idsProgramas)
    .eq('owner_id', eu.id)
    .order('position');

  if (erroItens) throw erroItens;

  // Busca as conclusões registradas pelos pacientes.
  const { data: conclusoes, error: erroConclusoes } = await cliente()
    .from('exercise_program_completions')
    .select('program_id,program_item_id,completed_at')
    .in('program_id', idsProgramas);

  if (erroConclusoes) throw erroConclusoes;

  const mapaConclusoes = new Map(
    (conclusoes || []).map(c => [c.program_item_id, c])
  );

  const idsPrivados = [...new Set(
    (todosItens || []).map(i => i.exercise_video_id).filter(Boolean)
  )];

  const idsOficiais = [...new Set(
    (todosItens || []).map(i => i.official_exercise_id).filter(Boolean)
  )];

  let privados = [];
  let oficiais = [];

  if (idsPrivados.length) {
    const resultado = await cliente()
      .from('exercise_videos')
      .select('id,title,category')
      .in('id', idsPrivados)
      .eq('owner_id', eu.id);

    if (resultado.error) throw resultado.error;
    privados = resultado.data || [];
  }

  if (idsOficiais.length) {
    const resultado = await cliente()
      .from('exercise_library')
      .select('id,title,category')
      .in('id', idsOficiais);

    if (resultado.error) throw resultado.error;
    oficiais = resultado.data || [];
  }

  const exercicios = new Map([
    ...privados.map(x => [x.id, x]),
    ...oficiais.map(x => [x.id, x])
  ]);

  const itensPorPrograma = new Map();

  for (const item of todosItens || []) {
    if (!itensPorPrograma.has(item.program_id)) {
      itensPorPrograma.set(item.program_id, []);
    }

    itensPorPrograma.get(item.program_id).push(item);
  }

  const dataHora = valor => {
    if (!valor) return '';

    return new Date(valor).toLocaleString('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short'
    });
  };

  const desenharLista = () => {
    lista.innerHTML = programas.map(p => {
      const itens = itensPorPrograma.get(p.id) || [];

      const concluidos = itens.filter(i =>
        mapaConclusoes.has(i.id)
      );

      const pendentes = itens.length - concluidos.length;

      const porcentagem = itens.length
        ? Math.round(concluidos.length / itens.length * 100)
        : 0;

      return `
        <article class="ex-card">

          <h3>${escapar(p.title)}</h3>

          <p><b>Paciente:</b> ${
            escapar(nomes.get(p.patient_id) || 'Paciente não encontrado')
          }</p>

          <p class="ex-muted">
            Criado em ${new Date(p.created_at).toLocaleDateString('pt-BR')}
          </p>

          <div style="background:#29251d;padding:12px;border-radius:9px;margin:12px 0">
            <b style="color:#e8c77d">Acompanhamento do paciente</b>

            <p style="margin:8px 0">
              <span style="color:#9fe0a9">✓ ${concluidos.length} concluídos</span>
              &nbsp; | &nbsp;
              <span style="color:#e8c77d">${pendentes} pendentes</span>
            </p>

            <div style="height:9px;background:#444;border-radius:20px;overflow:hidden">
              <div style="height:100%;width:${porcentagem}%;background:#9b7837;border-radius:20px"></div>
            </div>

            <p class="ex-muted" style="margin-bottom:0">
              ${porcentagem}% concluído
            </p>

            <div style="margin-top:12px">
              ${
                itens.length
                  ? itens.map((item, index) => {
                      const exercicio = exercicios.get(
                        item.exercise_video_id || item.official_exercise_id
                      );

                      const conclusao = mapaConclusoes.get(item.id);
                      const concluido = Boolean(conclusao);

                      return `
                        <div style="border-top:1px solid #514329;padding:10px 0">
                          <b>${index + 1}. ${
                            escapar(exercicio?.title || 'Exercício')
                          }</b>

                          <div style="font-size:13px;margin-top:5px;color:${
                            concluido ? '#9fe0a9' : '#e8c77d'
                          }">
                            ${
                              concluido
                                ? '✓ Concluído'
                                : '○ Pendente'
                            }
                          </div>

                          ${
                            concluido
                              ? `<div class="ex-muted">Realizado em ${dataHora(conclusao.completed_at)}</div>`
                              : ''
                          }
                        </div>
                      `;
                    }).join('')
                  : '<p class="ex-muted">Nenhum exercício neste programa.</p>'
              }
            </div>
          </div>

          <p>Compartilhamento:
            <b>${p.share_enabled ? 'Ativado' : 'Desativado'}</b>
          </p>

          <div class="ex-actions">
            <button class="ex-btn" data-edit="${escapar(p.id)}">
              Editar programa
            </button>

            <button class="ex-btn" data-share="${escapar(p.id)}">
              ${p.share_enabled ? 'Copiar link' : 'Ativar compartilhamento'}
            </button>

            <button class="ex-btn" data-disable="${escapar(p.id)}"
              ${p.share_enabled ? '' : 'disabled'}>
              Desativar link
            </button>

            <button class="ex-btn" data-delete-program="${escapar(p.id)}"
              style="border-color:#a94442;color:#ffaaaa">
              Excluir programa
            </button>
          </div>
        </article>
      `;
    }).join('');
  };

  desenharLista();

  // Editar programa.
  lista.querySelectorAll('[data-edit]').forEach(botao => {
    botao.onclick = async () => {
      const p = programas.find(x => x.id === botao.dataset.edit);
      if (!p) return;

      editor.innerHTML = '<div class="ex-card">Carregando programa...</div>';

      try {
        const itens = itensPorPrograma.get(p.id) || [];

        editor.innerHTML = `
          <div class="ex-card">
            <h3>Editar programa</h3>

            <label>Nome do programa
              <input class="ex-field" id="edit-program-title"
                maxlength="150" value="${escapar(p.title)}">
            </label>

            <label>Orientações gerais
              <textarea class="ex-field" id="edit-program-instructions" rows="3">${escapar(p.instructions || '')}</textarea>
            </label>

            <h3>Exercícios</h3>

            <div id="edit-program-items">
              ${itens.map((item, i) => {
                const exercicio = exercicios.get(
                  item.exercise_video_id || item.official_exercise_id
                );

                return `
                  <div class="ex-item">
                    <b>${escapar(exercicio?.title || 'Exercício')}</b>

                    <label>Séries
                      <input class="ex-field" type="number" min="1"
                        data-edit-field="sets" data-edit-index="${i}"
                        value="${item.sets ?? ''}">
                    </label>

                    <label>Repetições
                      <input class="ex-field"
                        data-edit-field="reps" data-edit-index="${i}"
                        value="${escapar(item.reps || '')}">
                    </label>

                    <label>Duração (segundos)
                      <input class="ex-field" type="number" min="0"
                        data-edit-field="duration_seconds" data-edit-index="${i}"
                        value="${item.duration_seconds ?? ''}">
                    </label>

                    <label>Orientações
                      <textarea class="ex-field"
                        data-edit-field="notes" data-edit-index="${i}">${escapar(item.notes || '')}</textarea>
                    </label>
                  </div>`;
              }).join('')}
            </div>

            <div class="ex-actions">
              <button class="ex-btn" id="edit-program-save">Salvar alterações</button>
              <button class="ex-btn" id="edit-program-cancel">Cancelar</button>
            </div>
          </div>`;

        el('edit-program-cancel').onclick = () => {
          editor.innerHTML = '';
        };

        el('edit-program-save').onclick = async () => {
          const titulo = el('edit-program-title').value.trim();
          const orientacoes = el('edit-program-instructions').value.trim();
          const salvarBotao = el('edit-program-save');

          if (!titulo) {
            alert('Informe o nome do programa.');
            return;
          }

          salvarBotao.disabled = true;
          salvarBotao.textContent = 'Salvando...';

          try {
            const { error: erroPrograma } = await cliente()
              .from('exercise_programs')
              .update({
                title: titulo,
                instructions: orientacoes
              })
              .eq('id', p.id)
              .eq('owner_id', eu.id);

            if (erroPrograma) throw erroPrograma;

            for (let i = 0; i < itens.length; i++) {
              const campo = nome => editor.querySelector(
                `[data-edit-field="${nome}"][data-edit-index="${i}"]`
              )?.value ?? '';

              const series = campo('sets');
              const duracao = campo('duration_seconds');

              const { error } = await cliente()
                .from('exercise_program_items')
                .update({
                  sets: series ? Number(series) : null,
                  reps: campo('reps').trim() || null,
                  duration_seconds: duracao ? Number(duracao) : null,
                  notes: campo('notes').trim() || null
                })
                .eq('id', itens[i].id)
                .eq('owner_id', eu.id);

              if (error) throw error;
            }

            alert('Programa atualizado com sucesso!');
            editor.innerHTML = '';
            renderizar();

          } catch (erro) {
            alert('Erro ao salvar alterações: ' + (erro.message || erro));
            salvarBotao.disabled = false;
            salvarBotao.textContent = 'Salvar alterações';
          }
        };

        editor.scrollIntoView({ behavior: 'smooth', block: 'start' });

      } catch (erro) {
        editor.innerHTML = `
          <div class="ex-card">
            Erro ao abrir programa: ${escapar(erro.message || erro)}
          </div>`;
      }
    };
  });

  // Ativar compartilhamento ou copiar link.
  lista.querySelectorAll('[data-share]').forEach(botao => {
    botao.onclick = async () => {
      const p = programas.find(x => x.id === botao.dataset.share);
      if (!p) return;

      if (!p.share_enabled) {
        const { error } = await cliente()
          .from('exercise_programs')
          .update({ share_enabled: true })
          .eq('id', p.id)
          .eq('owner_id', eu.id);

        if (error) {
          alert(error.message);
          return;
        }

        p.share_enabled = true;
      }

      if (!p.share_token) {
        alert('Este programa não possui código de compartilhamento.');
        return;
      }

      const link = `${location.origin}/programa.html?token=${p.share_token}`;

      try {
        await navigator.clipboard.writeText(link);
        alert('Link copiado! Você já pode enviar pelo WhatsApp.');
      } catch {
        prompt('Copie o link do programa:', link);
      }

      renderizar();
    };
  });

  // Desativar compartilhamento.
  lista.querySelectorAll('[data-disable]').forEach(botao => {
    botao.onclick = async () => {
      const p = programas.find(x => x.id === botao.dataset.disable);
      if (!p || !confirm('Deseja desativar o link deste programa?')) return;

      const { error } = await cliente()
        .from('exercise_programs')
        .update({ share_enabled: false })
        .eq('id', p.id)
        .eq('owner_id', eu.id);

      if (error) {
        alert(error.message);
        return;
      }

      alert('Compartilhamento desativado.');
      renderizar();
    };
  });

  // Excluir programa e seus exercícios.
  lista.querySelectorAll('[data-delete-program]').forEach(botao => {
    botao.onclick = async () => {
      const p = programas.find(x => x.id === botao.dataset.deleteProgram);
      if (!p) return;

      const confirmado = confirm(
        `Deseja realmente excluir o programa "${p.title}"?\n\n` +
        'Os exercícios vinculados, o histórico de conclusões e o link compartilhado também serão removidos.\n\n' +
        'Essa ação não poderá ser desfeita.'
      );

      if (!confirmado) return;

      botao.disabled = true;
      botao.textContent = 'Excluindo...';

      try {
        const { error } = await cliente()
          .from('exercise_programs')
          .delete()
          .eq('id', p.id)
          .eq('owner_id', eu.id);

        if (error) throw error;

        alert('Programa excluído com sucesso!');
        editor.innerHTML = '';
        renderizar();

      } catch (erro) {
        alert('Não foi possível excluir: ' + (erro.message || erro));
        botao.disabled = false;
        botao.textContent = 'Excluir programa';
      }
    };
  });
}

async function montarPrograma(destino) {
    const eu = usuario();

    const {data:pacientes,error} = await cliente()
      .from('patients')
      .select('id,name')
      .eq('owner_id',eu.id)
      .order('name');

    if (error) throw error;

    destino.innerHTML = `
      <div class="ex-card">
        <h3>Montar programa de exercícios</h3>
        <label>Paciente<select class="ex-field" id="program-patient">
          <option value="">Selecione um paciente</option>
          ${(pacientes || []).map(p => `<option value="${escapar(p.id)}">${escapar(p.name)}</option>`).join('')}
        </select></label>
        <label>Nome do programa<input class="ex-field" id="program-title" placeholder="Ex.: Exercícios para casa"></label>
        <label>Orientações gerais<textarea class="ex-field" id="program-instructions" rows="3"></textarea></label>
        <p><b>Exercícios selecionados</b></p>
        <div id="program-selected"></div>
        <button class="ex-btn" id="program-save">Salvar programa</button>
        <p class="ex-muted">Adicione exercícios pela Biblioteca oficial ou por Meus vídeos.</p>
      </div>`;

    const desenhar = () => {
      const box = el('program-selected');

      box.innerHTML = selecionados.length
        ? selecionados.map((x,i) => `
          <div class="ex-item">
            <b>${escapar(x.title)}</b> <span class="ex-muted">${escapar(x.category)}</span>
            <div class="ex-grid">
              <label>Séries<input class="ex-field" type="number" min="1" data-field="sets" data-index="${i}" placeholder="3"></label>
              <label>Repetições<input class="ex-field" data-field="reps" data-index="${i}" placeholder="10"></label>
              <label>Duração (segundos)<input class="ex-field" type="number" min="0" data-field="duration" data-index="${i}"></label>
              <label>Orientações<textarea class="ex-field" data-field="notes" data-index="${i}"></textarea></label>
            </div>
            <button class="ex-btn" data-remove="${i}">Remover</button>
          </div>`).join('')
        : '<p class="ex-muted">Nenhum exercício selecionado.</p>';

      box.querySelectorAll('[data-remove]').forEach(b => {
        b.onclick = () => {
          selecionados.splice(Number(b.dataset.remove),1);
          desenhar();
        };
      });
    };

    desenhar();

    el('program-save').onclick = async () => {
      const paciente = el('program-patient').value;
      const titulo = el('program-title').value.trim();

      if (!paciente || !titulo) {
        alert('Selecione o paciente e informe o nome do programa.');
        return;
      }

      if (!selecionados.length) {
        alert('Adicione pelo menos um exercício.');
        return;
      }

      const {data:programa,error:erroPrograma} = await cliente()
        .from('exercise_programs')
        .insert({
          owner_id:eu.id,
          patient_id:paciente,
          title:titulo,
          instructions:el('program-instructions').value.trim()
        })
        .select().single();

      if (erroPrograma) {
        alert(erroPrograma.message);
        return;
      }

      const itens = selecionados.map((x,i) => {
        const valor = campo => el('program-selected')
          .querySelector(`[data-field="${campo}"][data-index="${i}"]`)?.value || '';

        return {
          owner_id:eu.id,
          program_id:programa.id,
          exercise_video_id:x.source === 'private' ? x.id : null,
          official_exercise_id:x.source === 'official' ? x.id : null,
          sets:valor('sets') ? Number(valor('sets')) : null,
          reps:valor('reps') || null,
          duration_seconds:valor('duration') ? Number(valor('duration')) : null,
          notes:valor('notes') || null,
          position:i
        };
      });

      const {error:erroItens} = await cliente()
        .from('exercise_program_items').insert(itens);

      if (erroItens) {
        await cliente().from('exercise_programs')
          .delete().eq('id',programa.id).eq('owner_id',eu.id);
        alert('Erro ao salvar os exercícios: ' + erroItens.message);
        return;
      }

      
const compartilhar = confirm(
  'Programa salvo com sucesso!\n\nDeseja ativar o compartilhamento e gerar um link para o paciente?'
);

if (compartilhar) {
  const { error: erroCompartilhar } = await cliente()
    .from('exercise_programs')
    .update({ share_enabled: true })
    .eq('id', programa.id)
    .eq('owner_id', eu.id);

  if (erroCompartilhar) {
    alert('Programa salvo, mas não foi possível ativar o compartilhamento: ' + erroCompartilhar.message);
  } else if (!programa.share_token) {
    alert('Programa salvo, mas não foi possível obter o código do link.');
  } else {
    const link = `${window.location.origin}/programa.html?token=${programa.share_token}`;

    prompt('Copie este link e envie ao paciente pelo WhatsApp:', link);
  }
}

selecionados = [];
renderizar();

    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded',iniciar);
  } else {
    iniciar();
  }
})();
