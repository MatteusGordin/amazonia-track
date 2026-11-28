package com.amazonia.track.controller;

import com.amazonia.track.dto.ResumoFinanceiroResponse;
import com.amazonia.track.service.FinanceiroService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/financeiro")
@RequiredArgsConstructor
public class AdminFinanceiroController {

    private final FinanceiroService financeiroService;

    @GetMapping
    public ResumoFinanceiroResponse obterResumo() {
        return financeiroService.obterResumoConsolidado();
    }
}
