package com.amazonia.track.controller;

import com.amazonia.track.dto.LoteEstoqueRequest;
import com.amazonia.track.dto.LoteEstoqueResponse;
import com.amazonia.track.model.LoteEstoque;
import com.amazonia.track.model.Produto;
import com.amazonia.track.repository.ProdutoRepository;
import com.amazonia.track.service.LoteEstoqueService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/lotes")
@RequiredArgsConstructor
public class AdminLoteController {

    private final LoteEstoqueService loteService;
    private final ProdutoRepository produtoRepository;

    @GetMapping
    public List<LoteEstoqueResponse> listar() {
        return loteService.listarLotesOrdenados();
    }

    @PostMapping
    public LoteEstoqueResponse criar(@Valid @RequestBody LoteEstoqueRequest request) {
        Produto produto = new Produto();
        produto.setId(request.produtoId());

        LoteEstoque lote = new LoteEstoque();
        lote.setCodigoLote(request.codigoLote());
        lote.setProduto(produto);
        lote.setCamaraFria(request.camaraFria());
        lote.setDataFabricacao(request.dataFabricacao());
        lote.setDataValidade(request.dataValidade());
        lote.setQuantidadeInicial(request.quantidadeInicial());
        lote.setCustoUnitarioProducao(request.custoUnitarioProducao());
        return loteService.cadastrarLote(lote);
    }
}
