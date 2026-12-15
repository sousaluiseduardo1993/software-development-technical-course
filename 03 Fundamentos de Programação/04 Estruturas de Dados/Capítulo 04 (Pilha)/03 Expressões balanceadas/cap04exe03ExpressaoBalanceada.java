import java.util.Scanner;

class No {
    char valor;
    No proximo;

    No(char valor) {
        this.valor = valor;
        this.proximo = null;
    }
}

class Pilha {
    private No topo;

    public Pilha() {
        topo = null;
    }

    public void empilhar(char valor) {
        No novo = new No(valor);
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
}

public class cap04exe03ExpressaoBalanceada {

    public static boolean estaBalanceada(String expressao) {
        Pilha pilha = new Pilha();

        for (char c : expressao.toCharArray()) {
            if (c == '(') {
                pilha.empilhar(')');
            } else if (c == '[') {
                pilha.empilhar(']');
            } else if (c == '{') {
                pilha.empilhar('}');
            } else if (c == ')' || c == ']' || c == '}') {
                if (pilha.estaVazia() || pilha.desempilhar() != c) {
                    return false;
                }
            }
        }

        return pilha.estaVazia();
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);

        System.out.println("Digite uma expressão para verificar se está balanceada:");
        String entrada = scanner.nextLine();

        if (estaBalanceada(entrada)) {
            System.out.println("A expressão está balanceada!");
        } else {
            System.out.println("A expressão NÃO está balanceada.");
        }

        scanner.close();
    }
}
