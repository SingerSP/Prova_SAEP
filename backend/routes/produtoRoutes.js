const express = require('express');
const pool = require('../db');
const router = express.Router();

// Listar todos os produtos
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM produto');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao listar produtos', error });
    }
});

// Criar produto - COM DEBUG E COLUNAS CORRETAS
router.post('/', async (req, res) => {
    console.log('=== DADOS RECEBIDOS NO BACKEND ===');
    console.log('Body completo:', req.body);
    
    const {
        nome, codigo, fabricante, preco, armazenamento, cor, 
        sistema_operacional, processador, ram, categoria, 
        estoque_minimo, estoque_atual
    } = req.body;

    console.log('Campos individuais:');
    console.log('- nome:', nome);
    console.log('- codigo:', codigo);
    console.log('- fabricante:', fabricante);
    console.log('- preco:', preco);
    console.log('- armazenamento:', armazenamento);
    console.log('- cor:', cor);
    console.log('- sistema_operacional:', sistema_operacional);
    console.log('- processador:', processador);
    console.log('- ram:', ram);
    console.log('- categoria:', categoria);
    console.log('- estoque_minimo:', estoque_minimo);
    console.log('- estoque_atual:', estoque_atual);
    
    try {
        const [result] = await pool.query(
            `INSERT INTO produto 
            (nome, codigo, fabricante, preco, armazenamento, cor, 
             sistema_operacional, processador, ram, categoria, 
             estoque_minimo, estoque_atual) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                nome, 
                codigo || null, 
                fabricante || null, 
                preco || 0, 
                armazenamento || null, 
                cor || null,
                sistema_operacional || null, 
                processador || null, 
                ram || null, 
                categoria,
                estoque_minimo || 0, 
                estoque_atual || 0
            ]
        );
        
        console.log('=== PRODUTO INSERIDO COM SUCESSO ===');
        console.log('ID do produto inserido:', result.insertId);
        
        res.json({ 
            message: 'Produto criado com sucesso',
            id: result.insertId 
        });
    } catch (error) {
        console.log('=== ERRO DETALHADO ===');
        console.log('Mensagem do erro:', error.message);
        console.log('Código do erro:', error.code);
        console.log('SQL:', error.sql);
        
        res.status(500).json({ 
            message: 'Erro ao criar produto', 
            error: error.message,
            code: error.code
        });
    }
});

// Atualizar produto - CORRIGIDO
router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const {
        nome, codigo, fabricante, preco, armazenamento, cor, 
        sistema_operacional, processador, ram, categoria, 
        estoque_minimo, estoque_atual
    } = req.body;
    
    try {
        await pool.query(
            `UPDATE produto SET 
            nome=?, codigo=?, fabricante=?, preco=?, armazenamento=?, cor=?, 
            sistema_operacional=?, processador=?, ram=?, categoria=?, 
            estoque_minimo=?, estoque_atual=? 
            WHERE id_produto=?`,
            [
                nome, 
                codigo || null, 
                fabricante || null, 
                preco || 0, 
                armazenamento || null, 
                cor || null,
                sistema_operacional || null, 
                processador || null, 
                ram || null, 
                categoria,
                estoque_minimo || 0, 
                estoque_atual || 0,
                id
            ]
        );
        res.json({ message: 'Produto atualizado com sucesso' });
    } catch (error) {
        console.error('Erro ao atualizar produto:', error);
        res.status(500).json({ message: 'Erro ao atualizar produto', error: error.message });
    }
});

// Excluir produto
router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM produto WHERE id_produto=?', [id]);
        res.json({ message: 'Produto excluído com sucesso' });
    } catch (error) {
        res.status(500).json({ message: 'Erro ao excluir produto', error });
    }
});

module.exports = router;