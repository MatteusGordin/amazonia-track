package com.amazonia.track.controller;

import com.amazonia.track.dto.AuthResponse;
import com.amazonia.track.dto.LoginRequest;
import com.amazonia.track.exception.RegraNegocioException;
import com.amazonia.track.model.Usuario;
import com.amazonia.track.repository.UsuarioRepository;
import com.amazonia.track.security.JwtService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UsuarioRepository usuarioRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        Usuario usuario = usuarioRepository.findByEmail(request.email())
                .orElseThrow(() -> new RegraNegocioException("Email ou senha inválidos"));
        if (!passwordEncoder.matches(request.senha(), usuario.getSenha())) {
            throw new RegraNegocioException("Email ou senha inválidos");
        }
        return new AuthResponse(
                jwtService.gerarToken(usuario),
                usuario.getNome(),
                usuario.getEmail(),
                usuario.getRole().name());
    }
}
