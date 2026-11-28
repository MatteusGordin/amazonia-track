package com.amazonia.track.service;

import com.amazonia.track.dto.LoteEstoqueResponse;
import com.amazonia.track.enums.CategoriaFinanceira;
import com.amazonia.track.enums.StatusValidade;
import com.amazonia.track.exception.RegraNegocioException;
import com.amazonia.track.exception.RecursoNaoEncontradoException;
import com.amazonia.track.model.LoteEstoque;
import com.amazonia.track.model.Produto;
import com.amazonia.track.repository.LoteEstoqueRepository;
import com.amazonia.track.repository.ProdutoRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class LoteEstoqueService {

    private final LoteEstoqueRepository loteRepository;
    private final ProdutoRepository produtoRepository;
    private final FinanceiroService financeiroService;

    @Transactional
    public LoteEstoqueResponse cadastrarLote(LoteEstoque lote) {
        if (lote.getProduto() == null || lote.getProduto().getId() == null) {
            throw new RegraNegocioException("Produto é obrigatório para cadastrar lote.");
        }
        if (lote.getQuantidadeInicial() == null || lote.getQuantidadeInicial() <= 0) {
            throw new RegraNegocioException("Quantidade inicial deve ser maior que zero.");
        }
        if (lote.getCustoUnitarioProducao() == null) {
            throw new RegraNegocioException("Custo unitário de produção é obrigatório.");
        }
        if (lote.getCodigoLote() != null && loteRepository.findByCodigoLote(lote.getCodigoLote()).isPresent()) {
            throw new RegraNegocioException("Código de lote já cadastrado: " + lote.getCodigoLote());
        }

        Produto produto = produtoRepository.findById(lote.getProduto().getId())
                .orElseThrow(() -> new RecursoNaoEncontradoException(
                        "Produto não encontrado: " + lote.getProduto().getId()));

        lote.setProduto(produto);
        lote.setQuantidadeAtual(lote.getQuantidadeInicial());
        LoteEstoque salvo = loteRepository.save(lote);

        BigDecimal custoTotal = BigDecimal.valueOf(lote.getQuantidadeInicial())
                .multiply(lote.getCustoUnitarioProducao());
        financeiroService.registrarDespesaAutomatica(
                "Entrada de Lote " + salvo.getCodigoLote() + " - " + produto.getNome(),
                custoTotal,
                CategoriaFinanceira.PRODUCAO_LOTE,
                salvo.getId());

        return toResponse(salvo);
    }

    public List<LoteEstoqueResponse> listarLotesOrdenados() {
        return loteRepository.findAllByOrderByDataValidadeAsc().stream()
                .map(this::toResponse)
                .toList();
    }

    private LoteEstoqueResponse toResponse(LoteEstoque lote) {
        long diasParaVencer = ChronoUnit.DAYS.between(LocalDate.now(), lote.getDataValidade());
        StatusValidade statusSanitario;
        if (diasParaVencer <= 5) {
            statusSanitario = StatusValidade.CRITICO;
        } else if (diasParaVencer <= 15) {
            statusSanitario = StatusValidade.ALERTA;
        } else {
            statusSanitario = StatusValidade.NORMAL;
        }
        return LoteEstoqueResponse.from(lote, statusSanitario, diasParaVencer);
    }
}
