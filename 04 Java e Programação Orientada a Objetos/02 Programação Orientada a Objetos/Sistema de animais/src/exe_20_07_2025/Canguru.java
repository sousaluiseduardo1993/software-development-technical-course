package exe_20_07_2025;

public class Canguru extends Mamifero {

    public Canguru() {
        super(0.0, 0, 0, ""); // valores padrão, você pode alterar conforme necessário
    }

    @Override
    public void locomover() {
        System.out.println("Saltando");
    }

    @Override
    public void alimentar() {
        System.out.println("Comendo vegetais");
    }

    @Override
    public void emitirSom() {
        System.out.println("Som de canguru");
    }
}
