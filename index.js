const express = require('express');
const cors = require('cors');
const {pool} = require('./config');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended: false}));

const getProdutos = async(request, response) =>{
    try{
        const {rows} = await pool.query(`select codigo, nome, descricao, quantidade_estoque, valor, to_char(data_cadastro, 	'DD-MM-YYYY') AS
        data_cadastro FROM produtos order by nome;`);
        return response.status(200).json(rows);

    }catch (error){
        return response.status(400).json(
            {
                status: 'error',
                message: "erro ao consultar os produtos: "+error
            })
        }
    }

    const addProduto = async(request, response)=>{
        try{
            const {nome, descricao, quantidade_estoque, valor, data_cadastro} =request.body;
            const results = await pool.query(`insert into produtos(nome, descricao, quantidade_estoque, valor, data_cadastro) 
            values ($1, $2, $3, $4, $5) RETURNING codigo, nome, descricao, quantidade_estoque, valor, to_char(data_cadastro, 'yyyy-MM-dd') AS data_cadastro`, 
            [nome, descricao, quantidade_estoque,valor,data_cadastro]);

            const linhaInserida = results.rows[0];
            return response.status(200).json(

                {
                    status: 'success',
                    message: 'Produto criado com sucesso!',
                    objeto: linhaInserida
                }
            );
            
            }catch(error){
            return response.status(400).json(
                {
                    status:'error',
                    mesage : "Erro ao inserir o produto: "+ error
                }
            );
        }
    }

    const updateProduto = async(request, response) =>{
        try{
            const {codigo, nome, descricao, quantidade_estoque, valor, data_cadastro} = request.body;
            
            const results = await pool.query(`UPDATE produtos SET nome=$2, descricao=$3, quantidade_estoque=$4, valor=$5, data_cadastro=$6 WHERE codigo=$1
            RETURNING codigo, nome, descricao, quantidade_estoque, valor, to_char(data_cadastro, 'YYYY-MM-DD') AS data_cadastro`, [codigo, nome, descricao, quantidade_estoque, valor, data_cadastro]);
            
            const linhaAlterada = results.rows[0];
            return response.status(200).json(
                {
                    status: 'success',
                    message: 'Produto alterado com sucesso!',
                    objeto: linhaAlterada
                }
            );
        }catch(error){
            return response.status(400).json(
                {  
                  status :'error',
                mesage : "Erro ao alterar o produto: "+ error
                }
            );
        }
    }

    const deleteProduto = async (request, response) =>{
        const codigo = parseInt (request.params.codigo);
        try{
            const results = await pool.query(`DELETE FROM produtos WHERE codigo =$1`, [codigo]);

            if(results.rowCount == 0){
                return response.status(400).json({
                    status: 'error',
                    message : `Nenhum, registro encontrado com o codigo ${codigo} para ser removido` 
                });
                
            }else{
                return response.status(200).json({
                    status:'sucess',
                    message: 'Produto removido com sucesso'
                })
            }
        }catch (error){

        return response.status(400).json({
            status: 'error',
            message: 'error'
        })
    }
    }

const getProdutoPorCodigo = async (request, response) =>{
    const codigo = parseInt( request.params.codigo);

    try{
        const results = await pool.query(`SELECT codigo, nome, descricao, quantidade_estoque, valor, to_char(data_cadastro, 'YYYY-MM-DD') AS data_cadastro FROM produtos WHERE codigo= $1 `,[codigo]);
    
    if(results.rowCount == 0){
        return response.status(400).json({
            status: 'error',
            message : `Nenhum registro encontrado com o codigo ${codigo}` 
        });
        
    }else{
        const produto = results.rows[0];
        return response.status(200).json({produto})
    }
}catch (error){
        return response.status(400).json({
            status: 'error',
            message : error.message
        })
    }
}

app.route('/produtos')
.get( getProdutos)
.post(addProduto)
.put(updateProduto);

app.route('/produtos/:codigo')
    .get(getProdutoPorCodigo)
    .delete(deleteProduto);

app.listen(3002, ()=>{
    console.log('porta 3002');
});