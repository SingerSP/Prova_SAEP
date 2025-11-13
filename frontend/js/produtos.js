window.onpageshow = function(event) {
    if (event.persisted) {
        window.location.reload();
    }
};

// DECLARAR A VARIÁVEL produtoEditando NO INÍCIO
let produtoEditando = null;

document.addEventListener('DOMContentLoaded', async () => {
    const usuario = sessionStorage.getItem('usuario');
    if (!usuario) {
        window.location.href = 'login.html';
        return;
    }
    document.getElementById('usuarioMenu').innerText = `Logado como: ${usuario}`;
    await carregarProdutos();
});

async function carregarProdutos() {
    try {
        const response = await fetch('http://localhost:3000/produtos');
        const produtos = await response.json();
        const tbody = document.querySelector('#produtosTable tbody');
        tbody.innerHTML = '';
        produtos.forEach(p => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${p.nome}</td>
                <td>${p.categoria}</td>
                <td>${p.preco}</td>
                <td>${p.estoque_atual}</td>
                <td>
                    <button onclick='editarProduto(${p.id_produto}, "${p.nome}", "${p.codigo}", "${p.fabricante}", ${p.preco}, "${p.armazenamento}", "${p.cor}", "${p.sistema_operacional}", "${p.processador}", "${p.ram}", "${p.categoria}", ${p.estoque_minimo}, ${p.estoque_atual})'>Editar</button>
                    <button onclick='excluirProduto(${p.id_produto})'>Excluir</button>
                </td>`;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Erro ao carregar produtos:', error);
    }
}

// FUNÇÃO editarProduto CORRIGIDA
function editarProduto(id, nome, codigo, fabricante, preco, armazenamento, cor, sistema_operacional, processador, ram, categoria, estoque_minimo, estoque_atual) {
    produtoEditando = id;
    document.getElementById('nome').value = nome || '';
    document.getElementById('codigo').value = codigo || '';
    document.getElementById('categoria').value = categoria || '';
    document.getElementById('fabricante').value = fabricante || '';
    document.getElementById('preco').value = preco || '';
    document.getElementById('armazenamento').value = armazenamento || '';
    document.getElementById('cor').value = cor || '';
    document.getElementById('SO').value = sistema_operacional || '';
    document.getElementById('processador').value = processador || '';
    document.getElementById('ram').value = ram || '';
    document.getElementById('estoque_minimo').value = estoque_minimo || '';
    document.getElementById('estoque_atual').value = estoque_atual || '';
}

async function excluirProduto(id) {
    if (!confirm('Tem certeza que deseja excluir este produto?')) return;
    
    try {
        await fetch(`http://localhost:3000/produtos/${id}`, { method: 'DELETE' });
        alert('Produto excluído com sucesso!');
        await carregarProdutos();
    } catch (error) {
        console.error('Erro ao excluir produto:', error);
        alert('Erro ao excluir produto');
    }
}

// SEU EVENT LISTENER (já corrigido)
document.getElementById('produtoForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const produto = {
        nome: document.getElementById('nome').value,
        codigo: document.getElementById('codigo').value,
        fabricante: document.getElementById('fabricante').value,
        preco: document.getElementById('preco').value,
        armazenamento: document.getElementById('armazenamento').value,
        cor: document.getElementById('cor').value,
        sistema_operacional: document.getElementById('SO').value,
        processador: document.getElementById('processador').value,
        ram: document.getElementById('ram').value,
        categoria: document.getElementById('categoria').value,
        estoque_minimo: document.getElementById('estoque_minimo').value,
        estoque_atual: document.getElementById('estoque_atual').value
    };

    console.log('=== DADOS ENVIADOS DO FRONTEND ===');
    console.log(produto);

    try {
        let response;
        if (produtoEditando) {
            console.log('Editando produto ID:', produtoEditando);
            response = await fetch(`http://localhost:3000/produtos/${produtoEditando}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(produto)
            });
            produtoEditando = null;
        } else {
            console.log('Criando novo produto');
            response = await fetch('http://localhost:3000/produtos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(produto)
            });
        }

        const result = await response.json();
        console.log('Resposta do servidor:', result);
        
        if (response.ok) {
            alert('Produto salvo com sucesso! ID: ' + (result.id || 'N/A'));
            document.getElementById('produtoForm').reset();
            await carregarProdutos();
        } else {
            alert(`Erro: ${result.message}\nCódigo: ${result.code}`);
        }
    } catch (error) {
        console.error('Erro na requisição:', error);
        alert('Erro de conexão. Verifique o console.');
    }
});

function logout() {
    sessionStorage.clear();
    window.location.href = 'login.html';
}