package com.amazonia.track.controller;

import com.amazonia.track.dto.ProdutoResponse;
import com.amazonia.track.model.Produto;
import com.amazonia.track.service.CatalogoService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/catalogo")
@RequiredArgsConstructor
public class AdminCatalogoController {

    private final CatalogoService catalogoService;

    @GetMapping
    public List<ProdutoResponse> listar() {
        return catalogoService.listarTodos();
    }

    @PostMapping
    public ProdutoResponse criar(@RequestBody Produto produto) {
        return catalogoService.salvar(produto);
    }

    @PutMapping("/{id}")
    public ProdutoResponse atualizar(@PathVariable Long id, @RequestBody Produto produto) {
        return catalogoService.atualizar(id, produto);
    }

    @PatchMapping("/{id}/status")
    public ProdutoResponse alternarStatus(@PathVariable Long id) {
        return catalogoService.alternarStatus(id);
    }
}
