package com.amazonia.track.model;

import com.amazonia.track.enums.CategoriaProduto;
import com.amazonia.track.enums.UnidadeMedida;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "produtos")
public class Produto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nome;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private CategoriaProduto categoria;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private UnidadeMedida unidadeMedida;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal precoAtacado;

    private String temperaturaIdeal;

    @Column(columnDefinition = "TEXT")
    private String imagemBase64;

    @Column(nullable = false)
    private boolean ativo;
}
