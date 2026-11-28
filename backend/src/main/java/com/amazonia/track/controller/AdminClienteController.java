package com.amazonia.track.controller;

import com.amazonia.track.model.ClienteB2B;
import com.amazonia.track.service.ClienteB2BService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/clientes")
@RequiredArgsConstructor
public class AdminClienteController {

    private final ClienteB2BService clienteService;

    @GetMapping
    public List<ClienteB2B> listar() {
        return clienteService.listarTodos();
    }

    @PostMapping
    public ClienteB2B criar(@RequestBody ClienteB2B cliente) {
        return clienteService.salvar(cliente);
    }
}
