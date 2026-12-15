package exe_20_07_2025;

public class Tartaruga extends Reptil {

    public Tartaruga() {
        super(0.0, 0, 4, "Verde"); // valores padrão, ajuste conforme quiser
    }

    @Override
    public void locomover() {
        System.out.println("Andando lentamente");
    }

    @Override
    public void alimentar() {
        System.out.println("Comendo plantas");
    }

    @Override
    public void emitirSom() {
        System.out.println("Som de tartaruga");
    }
}
