package com.amazonia.track.repository;

import com.amazonia.track.model.ClienteB2B;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClienteB2BRepository extends JpaRepository<ClienteB2B, Long> {

    Optional<ClienteB2B> findByCnpj(String cnpj);

    List<ClienteB2B> findByAtivoTrue();
}
