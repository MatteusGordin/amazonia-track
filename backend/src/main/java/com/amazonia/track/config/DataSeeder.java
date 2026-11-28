package com.amazonia.track.config;

import com.amazonia.track.dto.ItemPedidoRequest;
import com.amazonia.track.dto.PedidoB2BRequest;
import com.amazonia.track.dto.PedidoB2BResponse;
import com.amazonia.track.enums.CategoriaProduto;
import com.amazonia.track.enums.FormaPagamento;
import com.amazonia.track.enums.Role;
import com.amazonia.track.enums.StatusPedido;
import com.amazonia.track.enums.UnidadeMedida;
import com.amazonia.track.model.ClienteB2B;
import com.amazonia.track.model.LoteEstoque;
import com.amazonia.track.model.Produto;
import com.amazonia.track.model.Usuario;
import com.amazonia.track.repository.ClienteB2BRepository;
import com.amazonia.track.repository.ProdutoRepository;
import com.amazonia.track.repository.UsuarioRepository;
import com.amazonia.track.service.LoteEstoqueService;
import com.amazonia.track.service.PedidoB2BService;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@Profile("!test")
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private static final String CAMARA_ACAI = "Câmara 01 - Açaí";
    private static final String CAMARA_POLPAS = "Câmara 02 - Polpas";

    private final UsuarioRepository usuarioRepository;
    private final ClienteB2BRepository clienteRepository;
    private final ProdutoRepository produtoRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final LoteEstoqueService loteService;
    private final PedidoB2BService pedidoService;

    @Override
    public void run(String... args) {
        if (usuarioRepository.count() > 0) {
            return;
        }
        criarAdministrador();
        List<ClienteB2B> clientes = criarClientes();
        List<Produto> produtos = criarProdutos();
        criarLotes(produtos);
        criarPedidos(clientes, produtos);
    }

    private void criarAdministrador() {
        Usuario administrador = new Usuario();
        administrador.setNome("Matteus Gordin");
        administrador.setEmail("admin@amazoniatrack.com.br");
        administrador.setSenha(passwordEncoder.encode("Amz@2026"));
        administrador.setRole(Role.ADMIN);
        usuarioRepository.save(administrador);
    }

    private List<ClienteB2B> criarClientes() {
        List<ClienteB2B> clientes = new ArrayList<>();
        clientes.add(criarCliente("Point do Açaí Benfica Ltda", "Point do Açaí Benfica",
                "11222333000144", "(91) 98812-1001", "Benevides", "90000.00"));
        clientes.add(criarCliente("Sorveteria Gelato Paraense Ltda", "Sorveteria Gelato Paraense",
                "22333444000155", "(91) 98823-2002", "Belém", "120000.00"));
        clientes.add(criarCliente("Restaurante Estação Tapajós Ltda", "Restaurante Estação Tapajós",
                "33444555000166", "(91) 98834-3003", "Belém", "75000.00"));
        clientes.add(criarCliente("Empório Amazônico Ltda", "Empório Amazônico",
                "44555666000177", "(91) 98845-4004", "Ananindeua", "105000.00"));
        return clientes;
    }

    private ClienteB2B criarCliente(String razaoSocial, String nomeFantasia, String cnpj,
                                    String telefone, String cidade, String limiteCredito) {
        ClienteB2B cliente = new ClienteB2B();
        cliente.setRazaoSocial(razaoSocial);
        cliente.setNomeFantasia(nomeFantasia);
        cliente.setCnpj(cnpj);
        cliente.setTelefone(telefone);
        cliente.setCidade(cidade);
        cliente.setLimiteCredito(new BigDecimal(limiteCredito));
        cliente.setAtivo(true);
        return clienteRepository.save(cliente);
    }

    private List<Produto> criarProdutos() {
        List<Produto> produtos = new ArrayList<>();
        produtos.add(criarProduto("Mix Açaí Especial 14% Sólidos - Balde 10L",
                CategoriaProduto.ACAI, UnidadeMedida.BALDE_10L, "165.00"));
        produtos.add(criarProduto("Mix Açaí Médio Popular 12% - Balde 10L",
                CategoriaProduto.ACAI, UnidadeMedida.BALDE_10L, "138.00"));
        produtos.add(criarProduto("Polpa de Cupuaçu Integral - Fardo 10x1kg",
                CategoriaProduto.POLPA_REGIONAL, UnidadeMedida.FARDO_12UN, "145.00"));
        produtos.add(criarProduto("Polpa de Taperebá (Cajá) - Fardo 10x1kg",
                CategoriaProduto.POLPA_REGIONAL, UnidadeMedida.FARDO_12UN, "132.00"));
        produtos.add(criarProduto("Polpa de Bacuri Selecionado - Caixa 10kg",
                CategoriaProduto.POLPA_REGIONAL, UnidadeMedida.CAIXA_10KG, "240.00"));
        produtos.add(criarProduto("Polpa de Acerola Natural - Fardo 10x1kg",
                CategoriaProduto.POLPA_REGIONAL, UnidadeMedida.FARDO_12UN, "98.00"));
        return produtos;
    }

    private Produto criarProduto(String nome, CategoriaProduto categoria,
                                 UnidadeMedida unidadeMedida, String precoAtacado) {
        Produto produto = new Produto();
        produto.setNome(nome);
        produto.setCategoria(categoria);
        produto.setUnidadeMedida(unidadeMedida);
        produto.setPrecoAtacado(new BigDecimal(precoAtacado));
        produto.setTemperaturaIdeal("-18°C");
        produto.setAtivo(true);
        return produtoRepository.save(produto);
    }

    private void criarLotes(List<Produto> produtos) {
        cadastrarLote("LOTE-2026-01A", produtos.get(0), CAMARA_ACAI, 40, 120, "48.00");
        cadastrarLote("LOTE-2026-01B", produtos.get(1), CAMARA_ACAI, 45, 150, "40.00");
        cadastrarLote("LOTE-2026-02A", produtos.get(2), CAMARA_POLPAS, 50, 90, "44.00");
        cadastrarLote("LOTE-2026-02B", produtos.get(3), CAMARA_POLPAS, 55, 80, "40.00");
        cadastrarLote("LOTE-2026-03A", produtos.get(4), CAMARA_POLPAS, 60, 60, "70.00");
        cadastrarLote("LOTE-2026-03B", produtos.get(5), CAMARA_POLPAS, 42, 100, "29.00");
        cadastrarLote("LOTE-2026-04A", produtos.get(0), CAMARA_ACAI, 58, 110, "49.00");
        cadastrarLote("LOTE-2026-04B", produtos.get(2), CAMARA_POLPAS, 9, 70, "44.00");
        cadastrarLote("LOTE-2026-05A", produtos.get(4), CAMARA_POLPAS, 12, 50, "72.00");
        cadastrarLote("LOTE-2026-05B", produtos.get(1), CAMARA_ACAI, 3, 40, "40.00");
    }

    private void cadastrarLote(String codigoLote, Produto produto, String camaraFria,
                               int diasValidade, int quantidade, String custoUnitario) {
        Produto referencia = new Produto();
        referencia.setId(produto.getId());

        LoteEstoque lote = new LoteEstoque();
        lote.setCodigoLote(codigoLote);
        lote.setProduto(referencia);
        lote.setCamaraFria(camaraFria);
        lote.setDataFabricacao(LocalDate.now().minusDays(10));
        lote.setDataValidade(LocalDate.now().plusDays(diasValidade));
        lote.setQuantidadeInicial(quantidade);
        lote.setCustoUnitarioProducao(new BigDecimal(custoUnitario));
        loteService.cadastrarLote(lote);
    }

    private void criarPedidos(List<ClienteB2B> clientes, List<Produto> produtos) {
        pedidoService.criarPedido(pedidoRequest(clientes.get(0), FormaPagamento.PIX_AVISTA,
                List.of(item(produtos.get(0), 60), item(produtos.get(5), 40))));

        PedidoB2BResponse separacao = pedidoService.criarPedido(pedidoRequest(clientes.get(1),
                FormaPagamento.FATURADO_15D,
                List.of(item(produtos.get(2), 50), item(produtos.get(3), 40))));
        pedidoService.atualizarStatus(separacao.id(), StatusPedido.SEPARACAO_CAMARA);

        PedidoB2BResponse emRota = pedidoService.criarPedido(pedidoRequest(clientes.get(2),
                FormaPagamento.PIX_AVISTA,
                List.of(item(produtos.get(4), 25), item(produtos.get(1), 50))));
        pedidoService.atualizarStatus(emRota.id(), StatusPedido.SEPARACAO_CAMARA);
        pedidoService.atualizarStatus(emRota.id(), StatusPedido.EM_ROTA);

        PedidoB2BResponse entregaPix = pedidoService.criarPedido(pedidoRequest(clientes.get(3),
                FormaPagamento.PIX_AVISTA,
                List.of(item(produtos.get(0), 70), item(produtos.get(4), 30))));
        pedidoService.atualizarStatus(entregaPix.id(), StatusPedido.ENTREGUE);

        PedidoB2BResponse entregaFaturada = pedidoService.criarPedido(pedidoRequest(clientes.get(0),
                FormaPagamento.FATURADO_30D,
                List.of(item(produtos.get(1), 90), item(produtos.get(2), 70))));
        pedidoService.atualizarStatus(entregaFaturada.id(), StatusPedido.ENTREGUE);

        pedidoService.criarPedido(pedidoRequest(clientes.get(1), FormaPagamento.FATURADO_15D,
                List.of(item(produtos.get(3), 30), item(produtos.get(5), 50))));
    }

    private ItemPedidoRequest item(Produto produto, int quantidade) {
        return new ItemPedidoRequest(produto.getId(), quantidade);
    }

    private PedidoB2BRequest pedidoRequest(ClienteB2B cliente, FormaPagamento formaPagamento,
                                           List<ItemPedidoRequest> itens) {
        return new PedidoB2BRequest(
                cliente.getId(),
                cliente.getNomeFantasia(),
                cliente.getCnpj(),
                cliente.getTelefone(),
                cliente.getCidade(),
                formaPagamento,
                LocalDate.now().plusDays(3),
                itens);
    }
}
