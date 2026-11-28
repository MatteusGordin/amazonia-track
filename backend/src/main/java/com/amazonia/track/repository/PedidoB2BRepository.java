package com.amazonia.track.repository;

import com.amazonia.track.enums.StatusPedido;
import com.amazonia.track.model.PedidoB2B;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PedidoB2BRepository extends JpaRepository<PedidoB2B, Long> {

    List<PedidoB2B> findAllByOrderByDataCriacaoDescIdDesc();

    Optional<PedidoB2B> findByCodigoPedido(String codigoPedido);

    List<PedidoB2B> findByStatus(StatusPedido status);
}
