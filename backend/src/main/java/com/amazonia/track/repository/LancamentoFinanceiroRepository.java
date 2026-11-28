package com.amazonia.track.repository;

import com.amazonia.track.enums.StatusPagamento;
import com.amazonia.track.model.LancamentoFinanceiro;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LancamentoFinanceiroRepository extends JpaRepository<LancamentoFinanceiro, Long> {

    List<LancamentoFinanceiro> findAllByOrderByDataRegistroDescIdDesc();

    List<LancamentoFinanceiro> findByPedidoId(Long pedidoId);

    List<LancamentoFinanceiro> findByLoteId(Long loteId);

    List<LancamentoFinanceiro> findByStatusPagamento(StatusPagamento statusPagamento);
}
