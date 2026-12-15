package br.com.dfvis.core;

import java.util.Arrays;
import java.util.List;

/**
 * Subclasse Moto — demonstra variação de comportamento.
 */
public class Moto extends Veiculo {
    private boolean possuiCarenagem;

    public Moto(String placa, String modelo, int ano, boolean possuiCarenagem) {
        super(placa, modelo, ano);
        this.possuiCarenagem = possuiCarenagem;
    }

    public boolean isPossuiCarenagem() { return possuiCarenagem; }
    public void setPossuiCarenagem(boolean possuiCarenagem) { this.possuiCarenagem = possuiCarenagem; }

    @Override
    public List<String> obterChecklist() {
        return Arrays.asList(
                "Verificar pneus (2)",
                "Checar sistema de ignição",
                "Inspecionar corrente/correia",
                "Verificar faróis e setas"
        );
    }
}
