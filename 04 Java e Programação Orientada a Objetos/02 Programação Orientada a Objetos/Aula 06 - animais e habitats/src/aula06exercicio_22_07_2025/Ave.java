package aula06exercicio_22_07_2025;

public class Ave extends Animal implements Aereo {

    public Ave(String nome, int idade) {
        super(nome, idade);
    }

    @Override
    public void emitirSom() {
        System.out.println(getNome() + " está cantando.");
    }

    @Override
    public void voar() {
        System.out.println(getNome() + " está voando.");
    }
}
