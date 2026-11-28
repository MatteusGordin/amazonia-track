package com.amazonia.track.service;

import com.amazonia.track.exception.RegraNegocioException;
import com.amazonia.track.model.ClienteB2B;
import com.amazonia.track.repository.ClienteB2BRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ClienteB2BService {

    private final ClienteB2BRepository clienteRepository;

    public List<ClienteB2B> listarTodos() {
        return clienteRepository.findAll();
    }

    @Transactional
    public ClienteB2B salvar(ClienteB2B cliente) {
        if (cliente.getId() == null && cliente.getCnpj() != null
                && clienteRepository.findByCnpj(cliente.getCnpj()).isPresent()) {
            throw new RegraNegocioException("CNPJ já cadastrado: " + cliente.getCnpj());
        }
        return clienteRepository.save(cliente);
    }
}
