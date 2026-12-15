package br.com.dfvis.core;

import java.util.Arrays;
import java.util.List;

/**
 * Subclasse Carro — demonstra herança e polimorfismo.
 */
public class Carro extends Veiculo {
    private int portas;

    public Carro(String placa, String modelo, int ano, int portas) {
        super(placa, modelo, ano);
        setPortas(portas);
    }

    public int getPortas() { return portas; }
    public void setPortas(int portas) {
        if (portas <= 0) throw new IllegalArgumentException("Número de portas inválido");
        this.portas = portas;
    }

    @Override
    public List<String> obterChecklist() {
        return Arrays.asList(
                "Verificar pneus (4)",
                "Verificar freios dianteiros e traseiros",
                "Checar faróis e lanternas",
                "Inspeção do motor e nível de óleo"
        );
    }
}
