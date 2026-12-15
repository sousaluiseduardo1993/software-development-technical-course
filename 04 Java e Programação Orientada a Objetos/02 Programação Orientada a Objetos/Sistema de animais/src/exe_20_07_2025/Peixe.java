package exe_20_07_2025;

public class Peixe extends Animal {
    private String corEscama;

    public Peixe(double peso, int idade, int qtdMembros, String corEscama) {
        super(peso, idade, qtdMembros);
        this.corEscama = corEscama;
    }

    public String getCorEscama() {
        return corEscama;
    }

    public void setCorEscama(String corEscama) {
        this.corEscama = corEscama;
    }

    public void soltarBolha() {
        System.out.println("Soltando bolhas...");
    }

    @Override
    public void locomover() {
        System.out.println("Nadando");
    }

    @Override
    public void alimentar() {
        System.out.println("Comendo substâncias aquáticas");
    }

    @Override
    public void emitirSom() {
        System.out.println("Peixe não emite som audível");
    }
}
