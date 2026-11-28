package com.amazonia.track.controller;

import com.amazonia.track.dto.PedidoB2BRequest;
import com.amazonia.track.dto.PedidoB2BResponse;
import com.amazonia.track.dto.ProdutoResponse;
import com.amazonia.track.service.CatalogoService;
import com.amazonia.track.service.PedidoB2BService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class VitrineController {

    private final CatalogoService catalogoService;
    private final PedidoB2BService pedidoService;

    @GetMapping("/catalogo")
    public List<ProdutoResponse> listarCatalogo() {
        return catalogoService.listarAtivos();
    }

    @PostMapping("/pedidos/novo")
    public PedidoB2BResponse criarPedido(@Valid @RequestBody PedidoB2BRequest request) {
        return pedidoService.criarPedido(request);
    }

    @GetMapping("/pedidos/rastrear/{codigoPedido}")
    public PedidoB2BResponse rastrear(@PathVariable String codigoPedido) {
        return pedidoService.rastrearPorCodigo(codigoPedido);
    }
}
