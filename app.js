const App = (() => {
    const STORAGE_KEY = 'ordem_paranormal_agent_pro';
    
    const ATRIBUTOS_DEF = [
        { id: 'agi', label: 'AGI', nome: 'Agilidade' },
        { id: 'for', label: 'FOR', nome: 'Força' },
        { id: 'int', label: 'INT', nome: 'Intelecto' },
        { id: 'pre', label: 'PRE', nome: 'Presença' },
        { id: 'vig', label: 'VIG', nome: 'Vigor' }
    ];

    const PERICIAS_DEF = [
        { id: 'acrobacia', nome: 'Acrobacia', attr: 'agi' },
        { id: 'adestramento', nome: 'Adestramento', attr: 'pre' },
        { id: 'artes', nome: 'Artes', attr: 'pre' },
        { id: 'atletismo', nome: 'Atletismo', attr: 'for' },
        { id: 'atualidades', nome: 'Atualidades', attr: 'int' },
        { id: 'ciencias', nome: 'Ciências', attr: 'int' },
        { id: 'crime', nome: 'Crime', attr: 'agi' },
        { id: 'diplomacia', nome: 'Diplomacia', attr: 'pre' },
        { id: 'enganacao', nome: 'Enganação', attr: 'pre' },
        { id: 'fortitude', nome: 'Fortitude', attr: 'vig' },
        { id: 'furtividade', nome: 'Furtividade', attr: 'agi' },
        { id: 'iniciativa', nome: 'Iniciativa', attr: 'agi' },
        { id: 'intimidacao', nome: 'Intimidação', attr: 'pre' },
        { id: 'intuicao', nome: 'Intuição', attr: 'pre' },
        { id: 'investigacao', nome: 'Investigação', attr: 'int' },
        { id: 'luta', nome: 'Luta', attr: 'for' },
        { id: 'medicina', nome: 'Medicina', attr: 'int' },
        { id: 'ocultismo', nome: 'Ocultismo', attr: 'int' },
        { id: 'percepcao', nome: 'Percepção', attr: 'pre' },
        { id: 'pilotagem', nome: 'Pilotagem', attr: 'agi' },
        { id: 'pontaria', nome: 'Pontaria', attr: 'agi' },
        { id: 'profissao', nome: 'Profissão', attr: 'int' },
        { id: 'reflexos', nome: 'Reflexos', attr: 'agi' },
        { id: 'religiao', nome: 'Religião', attr: 'pre' },
        { id: 'sobrevivencia', nome: 'Sobrevivência', attr: 'int' },
        { id: 'tatica', nome: 'Tática', attr: 'int' },
        { id: 'tecnologia', nome: 'Tecnologia', attr: 'int' },
        { id: 'vontade', nome: 'Vontade', attr: 'pre' }
    ];

    let state = {
        nome: '', classe: '',
        pv: { current: 10, max: 10 },
        pe: { current: 10, max: 10 },
        san: { current: 10, max: 10 },
        atributos: { agi: 1, for: 1, int: 1, pre: 1, vig: 1 },
        pericias: {},
        combate: { defEquip: 0, deslocamento: 9 },
        armas: [],
        inventario: [], // NOVO: Guarda os itens da mochila
        anotacoes: ''   // NOVO: Guarda as histórias e poderes
    };

    const dom = {};

    const init = () => {
        PERICIAS_DEF.forEach(p => { if(state.pericias[p.id] === undefined) state.pericias[p.id] = 0; });
        
        cacheDOM();
        loadState(); 
        
        renderAtributosGrid();
        renderPericias();
        renderVitals();
        calcularDefesa();
        renderArmas();
        renderInventario(); // NOVO
        
        bindEvents();
        
        writeToLog("Sistema carregado. Todas as abas operacionais.");
    };

    const cacheDOM = () => {
        dom.form = document.getElementById('ficha-form');
        dom.attrGrid = document.querySelector('.atributos-grid');
        dom.logConsole = document.getElementById('log-console');
        dom.inputNome = document.getElementById('nome');
        dom.inputClasse = document.getElementById('classe');
        dom.listaPericias = document.getElementById('lista-pericias');
        dom.anotacoes = document.getElementById('anotacoes'); // NOVO
    };

    const renderAtributosGrid = () => {
        let html = '';
        ATRIBUTOS_DEF.forEach(attr => {
            html += `
                <div class="attr-item" data-attr-id="${attr.id}">
                    <label for="${attr.id}" title="${attr.nome}">${attr.label}</label>
                    <input type="number" id="${attr.id}" name="${attr.id}" value="${state.atributos[attr.id]}" min="0" max="10">
                    <button type="button" class="btn-roll" data-action="roll" data-attr="${attr.id}">Rolar</button>
                </div>
            `;
        });
        dom.attrGrid.innerHTML = html;
    };

    const renderPericias = () => {
        let html = '';
        PERICIAS_DEF.forEach(p => {
            const valorAtual = state.pericias[p.id] || 0;
            html += `
            <div class="pericia-item" style="display: flex; align-items: center; justify-content: space-between; background: var(--bg-input); padding: 0.5rem 1rem; border-radius: 4px; border: 1px solid transparent; transition: 0.2s;">
                <span style="font-weight: bold; font-size: 0.85rem;">${p.nome} <span style="color: var(--color-text-muted); font-size: 0.7rem;">(${p.attr.toUpperCase()})</span></span>
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <input type="number" data-pericia="${p.id}" class="input-pericia-dinamica" value="${valorAtual}" style="width: 45px; text-align: center; border: none; border-bottom: 1px solid var(--border-color); background: transparent; color: white; font-size: 0.9rem;">
                    <button type="button" class="btn-roll" onclick="App.rolarPericia('${p.id}', '${p.attr}')" style="font-size: 0.6rem; padding: 0.2rem 0.5rem;">Rolar</button>
                </div>
            </div>`;
        });
        dom.listaPericias.innerHTML = html;
    };

    const renderVitals = () => {
        const tipos = ['pv', 'pe', 'san'];
        tipos.forEach(tipo => {
            const block = document.querySelector(`.vital-block.${tipo}`);
            if(!block) return;
            const currentEl = block.querySelector('.current');
            const maxEl = block.querySelector('.max');
            const barFill = block.querySelector('.bar-fill');

            currentEl.textContent = state[tipo].current;
            maxEl.textContent = state[tipo].max;
            const percent = state[tipo].max > 0 ? (state[tipo].current / state[tipo].max) * 100 : 0;
            barFill.style.width = `${percent}%`;
            if (tipo === 'pv') barFill.style.backgroundColor = percent < 25 ? 'var(--color-blood-bright)' : 'var(--color-blood)';
        });
    };

    const writeToLog = (message, type = 'info') => {
        const time = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        const entry = document.createElement('p');
        entry.classList.add('log-entry');
        if(type === 'roll') entry.innerHTML = `> [${time}] <span class="log-dice">${message}</span>`;
        else entry.innerHTML = `> [${time}] ${message}`;
        dom.logConsole.appendChild(entry);
        dom.logConsole.scrollTop = dom.logConsole.scrollHeight;
    };

    const bindEvents = () => {
        dom.attrGrid.addEventListener('click', e => {
            if (e.target.dataset.action === 'roll') rolarDado(e.target.dataset.attr);
        });

        dom.inputNome.addEventListener('input', e => { state.nome = e.target.value; saveState(); });
        dom.inputClasse.addEventListener('input', e => { state.classe = e.target.value; saveState(); });
        
        // NOVO: Auto-save das anotações
        dom.anotacoes.addEventListener('input', e => { state.anotacoes = e.target.value; saveState(); });

        dom.attrGrid.addEventListener('input', handleAttrInput);

        const vitalInputs = document.querySelectorAll('.vital-values [contenteditable="true"]');
        vitalInputs.forEach(input => {
            input.addEventListener('blur', handleVitalBlur);
            input.addEventListener('keydown', e => { if(e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });
        });

        dom.listaPericias.addEventListener('input', e => {
            if(e.target.classList.contains('input-pericia-dinamica')) {
                const periciaId = e.target.dataset.pericia;
                state.pericias[periciaId] = parseInt(e.target.value) || 0;
                saveState();
            }
        });
    };

    const handleAttrInput = (e) => {
        if (e.target.type === 'number') {
            const attrId = e.target.id;
            let val = parseInt(e.target.value);
            if(isNaN(val) || val < 0) val = 0;
            if(val > 10) val = 10;
            e.target.value = val;
            state.atributos[attrId] = val;
            saveState();
            calcularDefesa(); 
            renderInventario(); // Recalcula os espaços se a FOR mudar
        }
    };

    const handleVitalBlur = (e) => {
        const id = e.target.id;
        const [tipo, part] = id.split('-');
        let val = parseInt(e.target.textContent);
        if(isNaN(val) || val < 0) val = 0;
        if (part === 'current' && val > state[tipo].max) val = state[tipo].max;
        if (part === 'max' && val < state[tipo].current) state[tipo].current = val;
        state[tipo][part] = val;
        saveState();
        renderVitals();
    };

    const rolarDado = (attrId) => {
        const attrDef = ATRIBUTOS_DEF.find(a => a.id === attrId);
        executarRolagem(state.atributos[attrId], attrDef.nome.toUpperCase(), 0);
    };

    const rolarPericia = (idPericia, attrId) => {
        const periciaDef = PERICIAS_DEF.find(p => p.id === idPericia);
        const bonus = state.pericias[idPericia] || 0;
        executarRolagem(state.atributos[attrId], `Teste: ${periciaDef.nome}`, bonus);
    };

    const executarRolagem = (quantidade, titulo, bonus) => {
        const resultados = [];
        let msgConsole = `Rolando ${titulo} (${quantidade}d20)...<br>`;
        let valorBase = 0;

        if (quantidade === 0) {
            const d1 = Math.floor(Math.random() * 20) + 1;
            const d2 = Math.floor(Math.random() * 20) + 1;
            valorBase = Math.min(d1, d2);
            msgConsole += `[Deficiência] [${d1}, ${d2}]. Pior: ${valorBase}`;
        } else {
            for (let i = 0; i < quantidade; i++) resultados.push(Math.floor(Math.random() * 20) + 1);
            valorBase = Math.max(...resultados);
            msgConsole += `Dados: [${resultados.join(', ')}]. Melhor: ${valorBase}`;
        }

        const totalFinal = valorBase + bonus;
        if (bonus > 0) msgConsole += ` + ${bonus} (bônus) ➔ <span class="log-success" style="color: #e9b949; font-size: 1.2rem;">Total: ${totalFinal}</span>`;
        else msgConsole += ` ➔ <span class="log-success">Total: ${totalFinal}</span>`;

        writeToLog(msgConsole, 'roll');
    };

    const calcularDefesa = () => {
        const base = 10;
        const agi = state.atributos.agi;
        let equip = parseInt(document.getElementById('def-equip').value) || 0;
        state.combate.defEquip = equip;
        
        document.getElementById('def-agi').textContent = agi;
        document.getElementById('defesa-total').textContent = base + agi + equip;
        saveState();
    };

    const salvarValoresSimples = () => {
        state.combate.deslocamento = parseInt(document.getElementById('deslocamento').value) || 0;
        saveState();
    };

    // === SISTEMA DE ARMAS ===
    const renderArmas = () => {
        const container = document.getElementById('lista-armas');
        let html = '';

        state.armas.forEach(arma => {
            html += `
            <div style="background: var(--bg-input); padding: 1rem; border-radius: 4px; border: 1px solid var(--border-color);">
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                    <input type="text" value="${arma.nome}" onchange="App.atualizarArma(${arma.id}, 'nome', this.value)" placeholder="Nome da Arma" style="font-weight: bold; color: var(--color-blood-bright); background: transparent; border: none; border-bottom: 1px solid var(--border-color); font-size: 1.1rem; width: 40%;">
                    <button type="button" class="btn-roll" style="background: red; font-size: 0.6rem;" onclick="App.removerArma(${arma.id})">X</button>
                </div>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; align-items: end;">
                    <div>
                        <label style="font-size: 0.7rem; color: var(--color-text-muted);">Teste (Atributo + Bônus)</label>
                        <div style="display: flex; gap: 0.5rem;">
                            <select onchange="App.atualizarArma(${arma.id}, 'teste', this.value)" style="background: var(--bg-main); color: white; border: 1px solid var(--border-color); padding: 0.2rem;">
                                <option value="FOR" ${arma.teste === 'FOR' ? 'selected' : ''}>FOR</option>
                                <option value="AGI" ${arma.teste === 'AGI' ? 'selected' : ''}>AGI</option>
                                <option value="INT" ${arma.teste === 'INT' ? 'selected' : ''}>INT</option>
                            </select>
                            <input type="number" value="${arma.bonusTeste}" onchange="App.atualizarArma(${arma.id}, 'bonusTeste', this.value)" title="Bônus de Ataque" style="width: 50px; text-align: center; padding: 0.2rem;">
                            <button type="button" class="btn-roll" onclick="App.rolarAtaqueArma('${arma.nome}', '${arma.teste.toLowerCase()}', ${arma.bonusTeste})">Atacar</button>
                        </div>
                    </div>
                    <div>
                        <label style="font-size: 0.7rem; color: var(--color-text-muted);">Dano (Ex: 1 d10 + 0)</label>
                        <div style="display: flex; gap: 0.5rem; align-items: center;">
                            <input type="number" value="${arma.danoDados}" onchange="App.atualizarArma(${arma.id}, 'danoDados', this.value)" style="width: 40px; text-align: center; padding: 0.2rem;">
                            <span style="color: white;">d</span>
                            <input type="number" value="${arma.danoFaces}" onchange="App.atualizarArma(${arma.id}, 'danoFaces', this.value)" style="width: 40px; text-align: center; padding: 0.2rem;">
                            <span style="color: white;">+</span>
                            <input type="number" value="${arma.danoBonus}" onchange="App.atualizarArma(${arma.id}, 'danoBonus', this.value)" style="width: 40px; text-align: center; padding: 0.2rem;">
                            <button type="button" class="btn-roll" style="background: var(--color-pe); color: black;" onclick="App.rolarDano('${arma.nome}', ${arma.danoDados}, ${arma.danoFaces}, ${arma.danoBonus})">Dano</button>
                        </div>
                    </div>
                </div>
            </div>`;
        });
        container.innerHTML = html;
    };

    const atualizarArma = (id, campo, valor) => {
        const arma = state.armas.find(a => a.id === id);
        if(arma) { arma[campo] = (campo === 'nome' || campo === 'teste') ? valor : (parseInt(valor) || 0); saveState(); }
    };

    const rolarAtaqueArma = (nomeArma, attrId, bonusAtaque) => { executarRolagem(state.atributos[attrId], `Ataque: ${nomeArma}`, bonusAtaque); };

    const rolarDano = (nome, qtdDados, faces, bonus) => {
        let totalDano = 0; const resultados = [];
        for(let i = 0; i < qtdDados; i++) {
            const rolagem = Math.floor(Math.random() * faces) + 1;
            resultados.push(rolagem); totalDano += rolagem;
        }
        totalDano += bonus;
        let msg = `Causando dano com ${nome} (${qtdDados}d${faces}+${bonus})...<br>`;
        msg += `Dados: [${resultados.join(', ')}]`;
        if(bonus > 0) msg += ` + ${bonus}`;
        msg += ` ➔ <span class="log-success" style="color: var(--color-blood-bright); font-size: 1.2rem;">Dano: ${totalDano}</span>`;
        writeToLog(msg, 'roll');
    };

    const adicionarArma = () => {
        state.armas.push({ id: Date.now(), nome: 'Nova Arma', teste: 'FOR', bonusTeste: 0, danoDados: 1, danoFaces: 4, danoBonus: 0 });
        saveState(); renderArmas();
    };

    const removerArma = (id) => { state.armas = state.armas.filter(a => a.id !== id); saveState(); renderArmas(); };

    // === NOVO: SISTEMA DE INVENTÁRIO ===
    const renderInventario = () => {
        const container = document.getElementById('lista-inventario');
        let html = '';
        let espacosTotais = 0;

        state.inventario.forEach(item => {
            espacosTotais += item.espacos;
            html += `
            <div style="display: flex; gap: 0.5rem; align-items: center; background: var(--bg-input); padding: 0.5rem; border-radius: 4px; border: 1px solid var(--border-color);">
                <input type="text" value="${item.nome}" onchange="App.atualizarItem(${item.id}, 'nome', this.value)" placeholder="Nome do Item" style="flex: 2; background: transparent; border: none; border-bottom: 1px solid var(--border-color); color: white; padding: 0.2rem;">
                <input type="text" value="${item.detalhes}" onchange="App.atualizarItem(${item.id}, 'detalhes', this.value)" placeholder="Categoria / Detalhes" style="flex: 2; background: transparent; border: none; border-bottom: 1px solid var(--border-color); color: var(--color-text-muted); font-size: 0.8rem; padding: 0.2rem;">
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <label style="font-size: 0.7rem; color: var(--color-text-muted);">Peso</label>
                    <input type="number" value="${item.espacos}" onchange="App.atualizarItem(${item.id}, 'espacos', this.value)" style="width: 40px; text-align: center; padding: 0.2rem;">
                    <button type="button" class="btn-roll" style="background: red; padding: 0.2rem 0.5rem;" onclick="App.removerItem(${item.id})">X</button>
                </div>
            </div>`;
        });

        if (container) container.innerHTML = html;
        
        // Regra Oficial Ordem Paranormal: Espaços = FOR x 5 (mínimo 2)
        const forca = state.atributos.for || 0;
        const maxEspacos = forca > 0 ? forca * 5 : 2;
        
        const pesoAtualEl = document.getElementById('peso-atual');
        const pesoMaxEl = document.getElementById('peso-max');
        
        if (pesoAtualEl) {
            pesoAtualEl.textContent = espacosTotais;
            pesoAtualEl.style.color = espacosTotais > maxEspacos ? 'red' : 'white';
        }
        if (pesoMaxEl) pesoMaxEl.textContent = maxEspacos;
    };

    const adicionarItem = () => {
        state.inventario.push({ id: Date.now(), nome: '', detalhes: '', espacos: 1 });
        saveState(); renderInventario();
    };

    const removerItem = (id) => { state.inventario = state.inventario.filter(i => i.id !== id); saveState(); renderInventario(); };

    const atualizarItem = (id, campo, valor) => {
        const item = state.inventario.find(i => i.id === id);
        if(item) { item[campo] = campo === 'espacos' ? (parseInt(valor) || 0) : valor; saveState(); renderInventario(); }
    };

    // === EXPORT / IMPORT ===
    const exportarFicha = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        const nomeArquivo = state.nome ? state.nome.replace(/\s+/g, '_').toLowerCase() : 'agente_desconhecido';
        downloadAnchorNode.setAttribute("download", `${nomeArquivo}_ficha.json`);
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
        writeToLog(`Ficha exportada para ficheiro com sucesso.`, 'info');
    };

    const importarFicha = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const dadosImportados = JSON.parse(e.target.result);
                state = { ...state, ...dadosImportados };
                
                // Garante que arrays antigos que não existiam no JSON fiquem vazios em vez de quebrar
                if(!state.inventario) state.inventario = [];
                if(!state.armas) state.armas = [];
                
                saveState();
                
                dom.inputNome.value = state.nome || '';
                dom.inputClasse.value = state.classe || '';
                dom.anotacoes.value = state.anotacoes || ''; // Carrega as anotações
                document.getElementById('def-equip').value = state.combate.defEquip || 0;
                document.getElementById('deslocamento').value = state.combate.deslocamento || 9;
                
                renderAtributosGrid();
                renderVitals();
                calcularDefesa();
                renderPericias();
                renderArmas();
                renderInventario(); // Renderiza o inventário importado

                writeToLog(`Ficheiro de ${state.nome || 'agente'} importado com sucesso.`, 'success');
            } catch (erro) {
                writeToLog("Erro ao ler o ficheiro: documento corrompido.", 'error');
            }
        };
        reader.readAsText(file);
    };

    const saveState = () => { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); };

    const loadState = () => {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            state = { ...state, ...JSON.parse(saved) };
            if(!state.inventario) state.inventario = []; // Prevenção
            
            if(dom.inputNome) dom.inputNome.value = state.nome || '';
            if(dom.inputClasse) dom.inputClasse.value = state.classe || '';
            if(dom.anotacoes) dom.anotacoes.value = state.anotacoes || '';
            
            const defEquip = document.getElementById('def-equip');
            const deslocal = document.getElementById('deslocamento');
            if(defEquip && state.combate) defEquip.value = state.combate.defEquip || 0;
            if(deslocal && state.combate) deslocal.value = state.combate.deslocamento || 9;
        }
    };

    return { 
        init, exportarFicha, importarFicha, rolarPericia, 
        calcularDefesa, salvarValoresSimples, 
        adicionarArma, removerArma, rolarDano, atualizarArma, rolarAtaqueArma,
        adicionarItem, removerItem, atualizarItem
    };
})();

document.addEventListener('DOMContentLoaded', App.init);