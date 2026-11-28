package com.amazonia.track.service;

import com.amazonia.track.dto.ProdutoResponse;
import com.amazonia.track.exception.RecursoNaoEncontradoException;
import com.amazonia.track.model.LoteEstoque;
import com.amazonia.track.model.Produto;
import com.amazonia.track.repository.LoteEstoqueRepository;
import com.amazonia.track.repository.ProdutoRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CatalogoService {

    private final ProdutoRepository produtoRepository;
    private final LoteEstoqueRepository loteEstoqueRepository;

    public List<ProdutoResponse> listarAtivos() {
        return produtoRepository.findByAtivoTrue().stream()
                .map(this::toResponse)
                .toList();
    }

    public List<ProdutoResponse> listarTodos() {
        return produtoRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public ProdutoResponse salvar(Produto produto) {
        return toResponse(produtoRepository.save(produto));
    }

    @Transactional
    public ProdutoResponse atualizar(Long id, Produto dados) {
        Produto produto = buscarProduto(id);
        produto.setNome(dados.getNome());
        produto.setCategoria(dados.getCategoria());
        produto.setUnidadeMedida(dados.getUnidadeMedida());
        produto.setPrecoAtacado(dados.getPrecoAtacado());
        produto.setTemperaturaIdeal(dados.getTemperaturaIdeal());
        produto.setImagemBase64(dados.getImagemBase64());
        produto.setAtivo(dados.isAtivo());
        return toResponse(produtoRepository.save(produto));
    }

    @Transactional
    public ProdutoResponse alternarStatus(Long id) {
        Produto produto = buscarProduto(id);
        produto.setAtivo(!produto.isAtivo());
        return toResponse(produtoRepository.save(produto));
    }

    private Produto buscarProduto(Long id) {
        return produtoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Produto não encontrado: " + id));
    }

    private ProdutoResponse toResponse(Produto produto) {
        Integer estoqueDisponivel = loteEstoqueRepository.findLotesDisponiveisPorProduto(produto.getId()).stream()
                .mapToInt(LoteEstoque::getQuantidadeAtual)
                .sum();
        return ProdutoResponse.from(produto, estoqueDisponivel);
    }
}
