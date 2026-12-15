package exe_20_07_2025;

public class PeixeDourado extends Peixe {

    public PeixeDourado() {
        super(0.0, 0, 0, "Dourado"); // valores padrão, pode ajustar depois
    }

    @Override
    public void locomover() {
        System.out.println("Nadando lentamente");
    }

    @Override
    public void alimentar() {
        System.out.println("Comendo ração para peixes");
    }

    @Override
    public void emitirSom() {
        System.out.println("Peixe dourado não emite som audível");
    }
}
