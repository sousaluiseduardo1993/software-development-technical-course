package br.com.dfvis.core;

/**
 * Classe abstrata Veiculo com encapsulamento e validações simples.
 * Subclasses (Carro, Moto) implementam o checklist específico.
 */
public abstract class Veiculo implements Inspectavel {
    private Integer id;
    private String placa;
    private String modelo;
    private int ano;

    public Veiculo(String placa, String modelo, int ano) {
        setPlaca(placa);
        setModelo(modelo);
        setAno(ano);
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getPlaca() { return placa; }
    public void setPlaca(String placa) {
        if (placa == null || placa.trim().isEmpty()) throw new IllegalArgumentException("Placa inválida");
        this.placa = placa.trim().toUpperCase();
    }

    public String getModelo() { return modelo; }
    public void setModelo(String modelo) { this.modelo = modelo; }

    public int getAno() { return ano; }
    public void setAno(int ano) {
        if (ano < 1886 || ano > 2100) throw new IllegalArgumentException("Ano inválido");
        this.ano = ano;
    }

    @Override
    public String toString() {
        return String.format("%s [%s] %s (%d)", this.getClass().getSimpleName(), placa, modelo, ano);
    }
}
