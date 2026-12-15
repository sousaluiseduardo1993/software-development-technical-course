package aula06exercicio_22_07_2025;

public class Principal {

    public static void main(String[] args) {

        Cachorro cachorro = new Cachorro("Molesa", 5);
        Peixe peixe = new Peixe("Piranha", 2);
        Ave ave = new Ave("Passaro Preto", 3);

        System.out.println("Nome: " + cachorro.getNome() + " | Idade: " + cachorro.getIdade());
        cachorro.emitirSom();
        cachorro.dormir();
        cachorro.andar();

        System.out.println();

        System.out.println("Nome: " + peixe.getNome() + " | Idade: " + peixe.getIdade());
        peixe.emitirSom();
        peixe.dormir();
        peixe.nadar();

        System.out.println();

        System.out.println("Nome: " + ave.getNome() + " | Idade: " + ave.getIdade());
        ave.emitirSom();
        ave.dormir();
        ave.voar();
    }
}
