package br.com.dfvis.core;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Vistoria relaciona um Veiculo a uma data e possui status.
 * Fornece o checklist delegando ao veículo — exemplo de polimorfismo.
 */
public class Vistoria {
    private Integer id;
    private Veiculo veiculo;
    private LocalDateTime agendadaPara;
    private String status; // AGENDADA, CONCLUIDA, CANCELADA
    private String observacoes;

    public Vistoria(Veiculo veiculo, LocalDateTime agendadaPara) {
        this.veiculo = veiculo;
        this.agendadaPara = agendadaPara;
        this.status = "AGENDADA";
    }

    public List<String> obterChecklist() {
        // delega ao veículo: polimorfismo em ação
        return veiculo.obterChecklist();
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public Veiculo getVeiculo() { return veiculo; }
    public LocalDateTime getAgendadaPara() { return agendadaPara; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getObservacoes() { return observacoes; }
    public void setObservacoes(String observacoes) { this.observacoes = observacoes; }
}
