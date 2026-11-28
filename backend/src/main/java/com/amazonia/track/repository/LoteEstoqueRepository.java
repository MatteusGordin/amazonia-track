package com.amazonia.track.repository;

import com.amazonia.track.model.LoteEstoque;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface LoteEstoqueRepository extends JpaRepository<LoteEstoque, Long> {

    Optional<LoteEstoque> findByCodigoLote(String codigoLote);

    List<LoteEstoque> findAllByOrderByDataValidadeAsc();

    @Query("SELECT l FROM LoteEstoque l "
            + "WHERE l.produto.id = :produtoId "
            + "AND l.quantidadeAtual > 0 "
            + "AND l.dataValidade >= CURRENT_DATE "
            + "ORDER BY l.dataValidade ASC")
    List<LoteEstoque> findLotesDisponiveisPorProduto(@Param("produtoId") Long produtoId);
}
