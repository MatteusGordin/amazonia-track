package com.amazonia.track.repository;

import com.amazonia.track.enums.CategoriaProduto;
import com.amazonia.track.model.Produto;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProdutoRepository extends JpaRepository<Produto, Long> {

    List<Produto> findByAtivoTrue();

    List<Produto> findByCategoria(CategoriaProduto categoria);
}
