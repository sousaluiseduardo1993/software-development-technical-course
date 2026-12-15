package br.com.dfvis.core;

/**
 * Classe Cliente com encapsulamento (getters/setters com validação).
 */
public class Cliente {
    private Integer id;
    private String nome;
    private String documento;
    private String telefone;
    private String email;

    public Cliente(String nome, String documento) {
        setNome(nome);
        setDocumento(documento);
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getNome() { return nome; }
    public void setNome(String nome) {
        if (nome == null || nome.trim().isEmpty()) throw new IllegalArgumentException("Nome é obrigatório");
        this.nome = nome.trim();
    }

    public String getDocumento() { return documento; }
    public void setDocumento(String documento) { this.documento = documento == null ? null : documento.trim(); }

    public String getTelefone() { return telefone; }
    public void setTelefone(String telefone) { this.telefone = telefone == null ? null : telefone.trim(); }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email == null ? null : email.trim(); }

    @Override
    public String toString() {
        return String.format("Cliente{id=%s, nome='%s'}", id, nome);
    }
}
