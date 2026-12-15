package aula06exercicio_22_07_2025;

public class Peixe extends Animal implements Aquatico {

    public Peixe(String nome, int idade) {
        super(nome, idade);
    }

    @Override
    public void emitirSom() {
        System.out.println(getNome() + " faz bolhas.");
    }

    @Override
    public void nadar() {
        System.out.println(getNome() + " está nadando.");
    }
}
