package com.amazonia.track.dto;

import com.amazonia.track.enums.CategoriaProduto;
import com.amazonia.track.enums.UnidadeMedida;
import com.amazonia.track.model.Produto;
import java.math.BigDecimal;

public record ProdutoResponse(
        Long id,
        String nome,
        CategoriaProduto categoria,
        UnidadeMedida unidadeMedida,
        BigDecimal precoAtacado,
        String temperaturaIdeal,
        String imagemBase64,
        boolean ativo,
        Integer estoqueDisponivel) {

    public static ProdutoResponse from(Produto produto, Integer estoqueDisponivel) {
        return new ProdutoResponse(
                produto.getId(),
                produto.getNome(),
                produto.getCategoria(),
                produto.getUnidadeMedida(),
                produto.getPrecoAtacado(),
                produto.getTemperaturaIdeal(),
                produto.getImagemBase64(),
                produto.isAtivo(),
                estoqueDisponivel);
    }
}
