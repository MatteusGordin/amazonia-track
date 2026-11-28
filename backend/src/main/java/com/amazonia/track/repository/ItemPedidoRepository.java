package com.amazonia.track.repository;

import com.amazonia.track.model.ItemPedido;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ItemPedidoRepository extends JpaRepository<ItemPedido, Long> {

    List<ItemPedido> findByPedidoId(Long pedidoId);

    List<ItemPedido> findByLoteAlocadoId(Long loteAlocadoId);
}
