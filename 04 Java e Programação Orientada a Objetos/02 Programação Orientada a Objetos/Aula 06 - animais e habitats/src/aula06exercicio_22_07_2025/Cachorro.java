package aula06exercicio_22_07_2025;

public class Cachorro extends Animal implements Terrestre {

    public Cachorro(String nome, int idade) {
        super(nome, idade);
    }

    @Override
    public void emitirSom() {
        System.out.println(getNome() + " está latindo.");
    }

    @Override
    public void andar() {
        System.out.println(getNome() + " está andando.");
    }
}
