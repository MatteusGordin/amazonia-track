package com.amazonia.track.controller;

import com.amazonia.track.dto.AtualizarStatusRequest;
import com.amazonia.track.dto.PedidoB2BResponse;
import com.amazonia.track.service.PedidoB2BService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/pedidos")
@RequiredArgsConstructor
public class AdminPedidoController {

    private final PedidoB2BService pedidoService;

    @GetMapping
    public List<PedidoB2BResponse> listar() {
        return pedidoService.listarTodos();
    }

    @PutMapping("/{id}/status")
    public PedidoB2BResponse atualizarStatus(@PathVariable Long id,
                                             @Valid @RequestBody AtualizarStatusRequest request) {
        return pedidoService.atualizarStatus(id, request.status());
    }
}
