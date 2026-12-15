package exe_20_07_2025;

public class Cachorro extends Mamifero {

    public Cachorro() {
        super(0.0, 0, 0, ""); // valores padrão, você pode alterar conforme necessário
    }

    @Override
    public void locomover() {
        System.out.println("Correndo");
    }

    @Override
    public void alimentar() {
        System.out.println("Comendo ração");
    }

    @Override
    public void emitirSom() {
        System.out.println("Latindo");
    }
}
