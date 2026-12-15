package br.com.dfvis.core;

import java.time.LocalDateTime;

/**
 * Serviço simples que demonstra regras de negócio: agendamento e conclusão.
 */
public class ServicoVistoria {

    public Vistoria agendarVistoria(Veiculo veiculo, LocalDateTime quando) {
        Vistoria vistoria = new Vistoria(veiculo, quando);
        System.out.println("Agendando vistoria para: " + veiculo);
        System.out.println("Checklist:");
        vistoria.obterChecklist().forEach(item -> System.out.println(" - " + item));
        return vistoria;
    }

    public void concluirVistoria(Vistoria vistoria) {
        vistoria.setStatus("CONCLUIDA");
        System.out.println("Vistoria concluída para: " + vistoria.getVeiculo());
    }
}
