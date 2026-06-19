function myFunction()
{
    alert("Hello World!");
}

async function carregarEscolas() {
    try {
        const resposta = await fetch("resultado.json");

        if (!resposta.ok) {
            throw new Error("Nao foi possivel carregar o arquivo JSON.");
        }

        const dados = await resposta.json();
        // guardar globalmente para uso por outras funções
        window.DADOS_RESULTADO = dados;

        // suporta ambos ids: `escola` (novo) e `escolaSelect` (antigo)
        const select = document.getElementById("escola") || document.getElementById("escolaSelect");
        if (!select) {
            console.warn('Select de escolas nao encontrado no DOM');
            return;
        }

        // limpar opções existentes
        select.innerHTML = '';

        const escolasUnicas = [...new Set(
            dados
                .map(item => item.escola)
                .filter(escola => escola)
        )].sort((a, b) => a.localeCompare(b, "pt-BR"));
        // adicionar opção placeholder no topo para evitar seleção indesejada
        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.textContent = 'Todas as escolas';
        select.appendChild(placeholder);

        for (const escola of escolasUnicas) {
            const option = document.createElement("option");
            option.value = escola;
            option.textContent = escola;
            select.appendChild(option);
        }

        // garantir que a UI seja atualizada com os dados agregados inicialmente
        select.value = '';
        // disparar evento change para quem estiver escutando
        select.dispatchEvent(new Event('change'));
    } catch (erro) {
        console.error("Erro ao carregar escolas:", erro);
    }
}

carregarEscolas();

// atualiza UI quando selecionar escola
function atualizarUI(escola){
    const metaSpan = document.getElementById('meta-port');
    const metaMatSpan = document.getElementById('meta-mat');
    const ptQ1 = document.getElementById('pt-q1-count');
    const ptQ2 = document.getElementById('pt-q2-count');
    const ptQ3 = document.getElementById('pt-q3-count');
    const ptQ4 = document.getElementById('pt-q4-count');
    const mtQ1 = document.getElementById('mt-q1-count');
    const mtQ2 = document.getElementById('mt-q2-count');
    const mtQ3 = document.getElementById('mt-q3-count');
    const mtQ4 = document.getElementById('mt-q4-count');

    const meta = calcularMetaPort(escola || null);
    if(metaSpan) metaSpan.textContent = meta.weightedSum;
    if(ptQ1) ptQ1.textContent = meta.q1;
    if(ptQ2) ptQ2.textContent = meta.q2;
    if(ptQ3) ptQ3.textContent = meta.q3;
    if(ptQ4) ptQ4.textContent = meta.q4;
    // preencher os valores ponderados (substituir o 'x')
    const ptQ1x = document.getElementById('pt-q1-x');
    const ptQ2x = document.getElementById('pt-q2-x');
    const ptQ3x = document.getElementById('pt-q3-x');
    const ptQ4x = document.getElementById('pt-q4-x');
    if(ptQ1x) ptQ1x.textContent = (meta.q1 * 1).toString();
    if(ptQ2x) ptQ2x.textContent = (meta.q2 * 2).toString();
    if(ptQ3x) ptQ3x.textContent = (meta.q3 * 3).toString();
    if(ptQ4x) ptQ4x.textContent = (meta.q4 * 4).toString();

    const metaM = calcularMetaMat(escola || null);
    if(metaMatSpan) metaMatSpan.textContent = metaM.weightedSum;
    if(mtQ1) mtQ1.textContent = metaM.q1;
    if(mtQ2) mtQ2.textContent = metaM.q2;
    if(mtQ3) mtQ3.textContent = metaM.q3;
    if(mtQ4) mtQ4.textContent = metaM.q4;
    const mtQ1x = document.getElementById('mt-q1-x');
    const mtQ2x = document.getElementById('mt-q2-x');
    const mtQ3x = document.getElementById('mt-q3-x');
    const mtQ4x = document.getElementById('mt-q4-x');
    if(mtQ1x) mtQ1x.textContent = (metaM.q1 * 1).toString();
    if(mtQ2x) mtQ2x.textContent = (metaM.q2 * 2).toString();
    if(mtQ3x) mtQ3x.textContent = (metaM.q3 * 3).toString();
    if(mtQ4x) mtQ4x.textContent = (metaM.q4 * 4).toString();
}

// ligar evento de select após carregar dados
document.addEventListener('DOMContentLoaded', ()=>{
    const select = document.getElementById('escola') || document.getElementById('escolaSelect');
    if(!select) return;
    // quando mudar seleção
    select.addEventListener('change', ()=>{
        const escola = select.value || null;
        atualizarUI(escola);
    });
    // preencher UI inicialmente (todas)
    // se os dados já estiverem carregados, atualiza; caso contrário, esperar
    if(window.DADOS_RESULTADO){
        atualizarUI(null);
    } else {
        // observar quando dados estiverem disponíveis
        const interval = setInterval(()=>{
            if(window.DADOS_RESULTADO){
                clearInterval(interval);
                atualizarUI(null);
            }
        },100);
    }
});



// Helpers para calcular faixas de acertos em Português, considerando somente série "EM-3ª série"
function q1_port(records){
    // até 8 (ignorar zeros ou nulos)
    return records.filter(r => typeof r.portugues === 'number' && r.portugues > 0 && r.portugues <= 8).length;
}
function q2_port(records){
    // 9 até 11 (ignorar zeros ou nulos)
    return records.filter(r => typeof r.portugues === 'number' && r.portugues > 0 && r.portugues >= 9 && r.portugues <= 11).length;
}
function q3_port(records){
    // 12 até 13 (ignorar zeros ou nulos)
    return records.filter(r => typeof r.portugues === 'number' && r.portugues > 0 && r.portugues >= 12 && r.portugues <= 13).length;
}
function q4_port(records){
    // mais de 13 (ignorar zeros ou nulos)
    return records.filter(r => typeof r.portugues === 'number' && r.portugues > 13).length;
}

// --- Matemática (mesmas faixas aplicadas) ---
function q1_mat(records){
    // até 8 (ignorar zeros ou nulos)
    return records.filter(r => typeof r.matematica === 'number' && r.matematica > 0 && r.matematica <= 6).length;
}
function q2_mat(records){
    // 9 até 11 (ignorar zeros ou nulos)
    return records.filter(r => typeof r.matematica === 'number' && r.matematica > 0 && r.matematica >= 7 && r.matematica <= 8).length;
}
function q3_mat(records){
    // 12 até 13 (ignorar zeros ou nulos)
    return records.filter(r => typeof r.matematica === 'number' && r.matematica > 0 && r.matematica >= 9 && r.matematica <= 10).length;
}
function q4_mat(records){
    // mais de 13 (ignorar zeros ou nulos)
    return records.filter(r => typeof r.matematica === 'number' && r.matematica > 10).length;
}

function calcularMetaMat(escola){
    const dados = window.DADOS_RESULTADO || [];
    const filtrados = dados.filter(r => r.serie && r.serie.trim() === 'EM-3ª série' && (escola ? r.escola === escola : true));

    const c1 = q1_mat(filtrados);
    const c2 = q2_mat(filtrados);
    const c3 = q3_mat(filtrados);
    const c4 = q4_mat(filtrados);

    const weighted = ((c1*1 + c2*2 + c3*3 + c4*4)/(c1+c2+c3+c4)*100).toFixed(2); // média ponderada
    return { q1: c1, q2: c2, q3: c3, q4: c4, weightedSum: weighted };
}

// Calcula a meta de Português para uma escola (ou para todas se escola==null)
// Retorna um objeto: {q1,count1,q2,count2,q3,count3,q4,count4,weightedSum}
function calcularMetaPort(escola){
    const dados = window.DADOS_RESULTADO || [];
    const filtrados = dados.filter(r => r.serie && r.serie.trim() === 'EM-3ª série' && (escola ? r.escola === escola : true));

    const c1 = q1_port(filtrados);
    const c2 = q2_port(filtrados);
    const c3 = q3_port(filtrados);
    const c4 = q4_port(filtrados);

    const weighted = ((c1*1 + c2*2 + c3*3 + c4*4)/(c1+c2+c3+c4)*100).toFixed(2); // média ponderada

    return { q1: c1, q2: c2, q3: c3, q4: c4, weightedSum: weighted };
}

// Exemplo de uso: depois que os dados são carregados, chamar calcularMetaPort('ETEC XYZ')





