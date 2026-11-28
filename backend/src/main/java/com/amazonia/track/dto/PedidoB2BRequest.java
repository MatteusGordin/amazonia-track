package com.amazonia.track.dto;

import com.amazonia.track.enums.FormaPagamento;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;

public record PedidoB2BRequest(
        Long clienteB2BId,
        @NotBlank String nomeEstabelecimento,
        @NotBlank String cnpjCliente,
        String telefoneContato,
        String cidade,
        @NotNull FormaPagamento formaPagamento,
        LocalDate dataEntregaPrevista,
        @NotEmpty List<@Valid ItemPedidoRequest> itens) {
}
