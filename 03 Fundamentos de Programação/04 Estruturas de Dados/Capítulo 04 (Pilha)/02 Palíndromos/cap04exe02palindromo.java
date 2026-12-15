// cap04exe01palindromo.java

import java.util.Scanner;

// Classe do nó (elemento da pilha)
class Elemento {

    char valor;
    Elemento proximo;

    public Elemento(char valor) {
        this.valor = valor;
        this.proximo = null;
    }
}

// Classe da pilha (com ponteiros)
class Pilha {

    private Elemento topo;

    public Pilha() {
        topo = null;
    }

    public void empilhar(char valor) {
        Elemento novo = new Elemento(valor);
        novo.proximo = topo;
        topo = novo;
    }

    public char desempilhar() {
        if (estaVazia()) {
            throw new IllegalStateException("Pilha vazia");
        }
        char valor = topo.valor;
        topo = topo.proximo;
        return valor;
    }

    public boolean estaVazia() {
        return topo == null;
    }

    public void limpar() {
        topo = null;
    }
}

// Classe principal
public class cap04exe02palindromo {

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        Pilha pilha = new Pilha();

        System.out.print("Digite uma palavra: ");
        String palavra = scanner.nextLine().toLowerCase().replaceAll("[^a-z0-9]", "");

        // Empilhar todos os caracteres da palavra
        for (int i = 0; i < palavra.length(); i++) {
            pilha.empilhar(palavra.charAt(i));
        }

        // Comparar original com a ordem invertida (usando a pilha)
        boolean ehPalindromo = true;
        for (int i = 0; i < palavra.length(); i++) {
            char original = palavra.charAt(i);
            char invertido = pilha.desempilhar();
            if (original != invertido) {
                ehPalindromo = false;
                break;
            }
        }

        // Resultado
        if (ehPalindromo) {
            System.out.println("É um palíndromo!");
        } else {
            System.out.println("Não é um palíndromo.");
        }

        scanner.close();
    }
}
